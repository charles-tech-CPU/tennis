package com.charles.tennisresults.web;

import jakarta.persistence.EntityNotFoundException;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.TransientDataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.transaction.CannotCreateTransactionException;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

/**
 * Traduit les exceptions en reponses JSON {"error": "..."} lisibles par le front, avec un code
 * HTTP precis, et journalise chaque erreur avec la requete en cause (methode, chemin, parametres).
 * Erreurs attendues (4xx) : un avertissement d'une ligne. Base de donnees ou erreur imprevue :
 * une erreur avec la trace complete, jamais renvoyee au client.
 */
@RestControllerAdvice
public class ApiExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(ApiExceptionHandler.class);

    static final String DATABASE_UNAVAILABLE = "Base de donnees indisponible, reessaie dans un instant.";
    static final String DATABASE_ERROR = "Erreur d'acces a la base de donnees.";
    static final String DATA_CONFLICT = "Operation refusee : elle entre en conflit avec les donnees existantes "
            + "(doublon ou element encore utilise).";
    static final String UNREADABLE_BODY = "Requete illisible : JSON mal forme ou valeur inconnue.";
    static final String INTERNAL_ERROR = "Erreur interne du serveur.";

    @ExceptionHandler(EntityNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleNotFound(EntityNotFoundException ex, HttpServletRequest request) {
        return expected(HttpStatus.NOT_FOUND, ex.getMessage(), request);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleBadRequest(
            IllegalArgumentException ex, HttpServletRequest request) {
        return expected(HttpStatus.BAD_REQUEST, ex.getMessage(), request);
    }

    /** @Valid en echec : on nomme chaque champ refuse au lieu du "Bad Request" par defaut. */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleInvalidBody(
            MethodArgumentNotValidException ex, HttpServletRequest request) {
        String fields = ex.getBindingResult().getFieldErrors().stream()
                .map(error -> error.getField() + " : " + error.getDefaultMessage())
                .sorted()
                .collect(Collectors.joining(", "));
        String message = fields.isEmpty() ? "Saisie invalide." : "Saisie invalide (" + fields + ").";
        return expected(HttpStatus.BAD_REQUEST, message, request);
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<Map<String, String>> handleTypeMismatch(
            MethodArgumentTypeMismatchException ex, HttpServletRequest request) {
        return expected(
                HttpStatus.BAD_REQUEST,
                "Parametre '" + ex.getName() + "' invalide : '" + ex.getValue() + "'.",
                request);
    }

    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<Map<String, String>> handleMissingParameter(
            MissingServletRequestParameterException ex, HttpServletRequest request) {
        return expected(HttpStatus.BAD_REQUEST, "Parametre '" + ex.getParameterName() + "' manquant.", request);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, String>> handleUnreadableBody(
            HttpMessageNotReadableException ex, HttpServletRequest request) {
        log.warn(
                "{} -> 400 : {}",
                describe(request),
                oneLine(ex.getMostSpecificCause().getMessage()));
        return body(HttpStatus.BAD_REQUEST, UNREADABLE_BODY);
    }

    /** Contrainte de la base (unicite, cle etrangere) violee, par exemple par deux saisies simultanees. */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, String>> handleDataConflict(
            DataIntegrityViolationException ex, HttpServletRequest request) {
        log.warn(
                "{} -> 409 : {}",
                describe(request),
                oneLine(ex.getMostSpecificCause().getMessage()));
        return body(HttpStatus.CONFLICT, DATA_CONFLICT);
    }

    /** Base injoignable, connexion impossible ou requete trop longue : 503, le client peut reessayer. */
    @ExceptionHandler({
        DataAccessResourceFailureException.class,
        CannotCreateTransactionException.class,
        TransientDataAccessException.class
    })
    public ResponseEntity<Map<String, String>> handleDatabaseUnavailable(Exception ex, HttpServletRequest request) {
        log.error("{} -> 503 : base de donnees indisponible", describe(request), ex);
        return body(HttpStatus.SERVICE_UNAVAILABLE, DATABASE_UNAVAILABLE);
    }

    @ExceptionHandler(DataAccessException.class)
    public ResponseEntity<Map<String, String>> handleDatabaseError(DataAccessException ex, HttpServletRequest request) {
        log.error("{} -> 500 : erreur d'acces a la base", describe(request), ex);
        return body(HttpStatus.INTERNAL_SERVER_ERROR, DATABASE_ERROR);
    }

    /**
     * Le reste : les exceptions MVC qui portent leur propre code (route inconnue, methode non
     * permise...) le gardent ; toute autre exception devient une 500 sans detail pour le client.
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, String>> handleUnexpected(Exception ex, HttpServletRequest request) {
        if (ex instanceof ErrorResponse errorResponse) {
            HttpStatusCode status = errorResponse.getStatusCode();
            log.warn("{} -> {} : {}", describe(request), status.value(), oneLine(ex.getMessage()));
            return ResponseEntity.status(status).body(Map.of("error", mvcMessage(status)));
        }
        log.error("{} -> 500 : erreur imprevue", describe(request), ex);
        return body(HttpStatus.INTERNAL_SERVER_ERROR, INTERNAL_ERROR);
    }

    private static ResponseEntity<Map<String, String>> expected(
            HttpStatus status, String message, HttpServletRequest request) {
        log.warn("{} -> {} : {}", describe(request), status.value(), oneLine(message));
        return body(status, message);
    }

    private static ResponseEntity<Map<String, String>> body(HttpStatus status, String message) {
        return ResponseEntity.status(status)
                .body(Map.of("error", message == null ? status.getReasonPhrase() : message));
    }

    private static String mvcMessage(HttpStatusCode status) {
        return switch (status.value()) {
            case 404 -> "Ressource introuvable.";
            case 405 -> "Methode HTTP non permise sur cette route.";
            case 415 -> "Format de requete non supporte (JSON attendu).";
            default -> "Requete refusee (" + status.value() + ").";
        };
    }

    /** "PUT /api/matches/12/score?x=1" : de quoi retrouver l'appel dans les logs. */
    static String describe(HttpServletRequest request) {
        String query = request.getQueryString();
        String call = request.getMethod() + " " + request.getRequestURI() + (query == null ? "" : "?" + query);
        return oneLine(call);
    }

    /** Retours a la ligne neutralises : une saisie forgee ne peut pas inventer de fausses lignes de log. */
    static String oneLine(String text) {
        return text == null ? null : text.replaceAll("[\r\n]", "_");
    }
}
