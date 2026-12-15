package com.charles.tennisresults.web;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.sql.SQLException;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.InvalidDataAccessResourceUsageException;
import org.springframework.dao.QueryTimeoutException;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.CannotCreateTransactionException;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

class ApiExceptionHandlerTest {

    record Body(@NotBlank String lastName) {}

    enum Kind {
        A
    }

    record KindBody(Kind kind) {}

    /** Controleur de test : chaque route leve l'exception a traduire. */
    @RestController
    static class FailingController {

        @GetMapping("/fail/{what}")
        String fail(@PathVariable String what) {
            throw switch (what) {
                case "not-found" -> new EntityNotFoundException("Tournoi introuvable: 5");
                case "bad" -> new IllegalArgumentException("Choisissez les deux equipes.");
                case "db-down" -> new DataAccessResourceFailureException("Connection refused");
                case "no-tx" -> new CannotCreateTransactionException("Could not open JPA EntityManager");
                case "slow" -> new QueryTimeoutException("canceling statement due to user request");
                case "conflict" ->
                    new DataIntegrityViolationException(
                            "x", new SQLException("duplicate key value violates unique constraint \"uk_player\""));
                case "sql" -> new InvalidDataAccessResourceUsageException("relation \"foo\" does not exist");
                default -> new IllegalStateException("secret interne a ne pas exposer");
            };
        }

        @GetMapping("/typed/{id}")
        Long typed(@PathVariable Long id) {
            return id;
        }

        @GetMapping("/param")
        Long param(@RequestParam Long player1Id) {
            return player1Id;
        }

        @PostMapping("/valid")
        String valid(@Valid @RequestBody Body body) {
            return body.lastName();
        }

        @PostMapping("/kind")
        String kind(@RequestBody KindBody body) {
            return body.kind().name();
        }
    }

    private final MockMvc mvc = MockMvcBuilders.standaloneSetup(new FailingController())
            .setControllerAdvice(new ApiExceptionHandler())
            .build();

    @Test
    void uneRessourceIntrouvableRenvoie404AvecLeMessage() throws Exception {
        mvc.perform(get("/fail/not-found"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("Tournoi introuvable: 5"));
    }

    @Test
    void uneSaisieInvalideRenvoie400AvecLeMessage() throws Exception {
        mvc.perform(get("/fail/bad"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Choisissez les deux equipes."));
    }

    @Test
    void unChampRefuseParValidEstNommeDansLeMessage() throws Exception {
        mvc.perform(post("/valid").contentType(MediaType.APPLICATION_JSON).content("{\"lastName\":\" \"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value(org.hamcrest.Matchers.startsWith("Saisie invalide (lastName : ")));
    }

    @Test
    void unIdentifiantNonNumeriqueRenvoie400Clair() throws Exception {
        mvc.perform(get("/typed/abc"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Parametre 'id' invalide : 'abc'."));
    }

    @Test
    void unParametreManquantEstNomme() throws Exception {
        mvc.perform(get("/param"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Parametre 'player1Id' manquant."));
    }

    @Test
    void unJsonIllisibleOuUneValeurInconnueRenvoie400() throws Exception {
        mvc.perform(post("/kind").contentType(MediaType.APPLICATION_JSON).content("{\"kind\":\"ZZZ\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value(ApiExceptionHandler.UNREADABLE_BODY));
        mvc.perform(post("/kind").contentType(MediaType.APPLICATION_JSON).content("{pas du json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value(ApiExceptionHandler.UNREADABLE_BODY));
    }

    @Test
    void uneBaseIndisponibleRenvoie503() throws Exception {
        for (String what : new String[] {"db-down", "no-tx", "slow"}) {
            mvc.perform(get("/fail/" + what))
                    .andExpect(status().isServiceUnavailable())
                    .andExpect(jsonPath("$.error").value(ApiExceptionHandler.DATABASE_UNAVAILABLE));
        }
    }

    @Test
    void uneContrainteDeLaBaseVioleeRenvoie409SansLeDetailSql() throws Exception {
        mvc.perform(get("/fail/conflict"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").value(ApiExceptionHandler.DATA_CONFLICT));
    }

    @Test
    void uneAutreErreurDeBaseRenvoie500SansLeDetailSql() throws Exception {
        mvc.perform(get("/fail/sql"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.error").value(ApiExceptionHandler.DATABASE_ERROR));
    }

    @Test
    void uneErreurImprevueRenvoie500SansExposerLeMessageInterne() throws Exception {
        mvc.perform(get("/fail/boom"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.error").value(ApiExceptionHandler.INTERNAL_ERROR));
    }

    @Test
    void lesErreursMvcGardentLeurCode() throws Exception {
        mvc.perform(post("/typed/1"))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(jsonPath("$.error").value("Methode HTTP non permise sur cette route."));
        mvc.perform(post("/valid").contentType(MediaType.TEXT_PLAIN).content("x"))
                .andExpect(status().isUnsupportedMediaType())
                .andExpect(jsonPath("$.error").value("Format de requete non supporte (JSON attendu)."));
    }

    @Test
    void lAppelJournaliseTientSurUneLigne() {
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/stats");
        request.setQueryString("season=2026\r\nFAUX LOG");

        assertThat(ApiExceptionHandler.describe(request)).isEqualTo("GET /api/stats?season=2026__FAUX LOG");
        assertThat(ApiExceptionHandler.oneLine(null)).isNull();
    }
}
