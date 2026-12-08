package com.classflow.backendspringboot.auth.passwordreset.controller;

import com.classflow.backendspringboot.auth.passwordreset.dto.ForgotPasswordRequest;
import com.classflow.backendspringboot.auth.passwordreset.dto.ResetPasswordRequest;
import com.classflow.backendspringboot.auth.passwordreset.service.PasswordResetService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final PasswordResetService passwordResetService;

    public AuthController(PasswordResetService passwordResetService) {
        this.passwordResetService = passwordResetService;
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {
        passwordResetService.forgotPassword(request.email());
        return ResponseEntity.ok(Map.of(
                "message", "Si cette adresse correspond à un compte actif, vous recevrez un lien de réinitialisation. "
                        + "En développement local sans SMTP, consultez les journaux du backend."
        ));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, String>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request) {
        try {
            passwordResetService.resetPassword(request.token(), request.newPassword());
            return ResponseEntity.ok(Map.of("message", "Votre mot de passe a été réinitialisé."));
        } catch (IllegalArgumentException exception) {
            return ResponseEntity.badRequest().body(Map.of("message", "Ce lien de réinitialisation est invalide ou expiré."));
        }
    }
}
