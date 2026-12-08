package com.classflow.backendspringboot.auth.passwordreset.controller;

import com.classflow.backendspringboot.auth.passwordreset.dto.ForgotPasswordRequest;
import com.classflow.backendspringboot.auth.passwordreset.service.PasswordResetService;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

class AuthControllerTest {

    @Test
    void forgotPasswordReturnsSameNeutralMessageForEveryAddress() {
        PasswordResetService service = mock(PasswordResetService.class);
        AuthController controller = new AuthController(service);

        var firstResponse = controller.forgotPassword(new ForgotPasswordRequest("known@example.com"));
        var secondResponse = controller.forgotPassword(new ForgotPasswordRequest("unknown@example.com"));

        assertEquals(200, firstResponse.getStatusCode().value());
        assertEquals(firstResponse.getBody(), secondResponse.getBody());
        assertEquals("Si cette adresse correspond à un compte actif, vous recevrez un lien de réinitialisation. "
                        + "En développement local sans SMTP, consultez les journaux du backend.",
                firstResponse.getBody().get("message"));
        verify(service).forgotPassword("known@example.com");
        verify(service).forgotPassword("unknown@example.com");
    }
}
