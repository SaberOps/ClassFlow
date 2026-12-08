package com.classflow.backendspringboot.auth.passwordreset.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.util.Arrays;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;
    private final String senderEmail;
    private final String smtpUsername;
    private final String smtpPassword;
    private final Environment environment;

    public EmailService(
            JavaMailSender mailSender,
            @Value("${app.mail.from:}") String senderEmail,
            @Value("${spring.mail.username:}") String smtpUsername,
            @Value("${spring.mail.password:}") String smtpPassword,
            Environment environment) {
        this.mailSender = mailSender;
        this.senderEmail = senderEmail;
        this.smtpUsername = smtpUsername;
        this.smtpPassword = smtpPassword;
        this.environment = environment;
    }

    public void sendResetEmail(String email, String resetLink) {
        if (isLocalProfile() && (!StringUtils.hasText(smtpUsername) || !StringUtils.hasText(smtpPassword))) {
            log.warn("SMTP is not configured. Local password reset link: {}", resetLink);
            return;
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(senderEmail);
        message.setTo(email);
        message.setSubject("Réinitialisation de votre mot de passe ClassFlow");
        message.setText("""
                Une réinitialisation du mot de passe de votre compte ClassFlow a été demandée.

                Utilisez le lien suivant pour choisir un nouveau mot de passe :
                %s

                Ce lien expire dans 15 minutes et ne peut être utilisé qu’une seule fois.
                Si vous n’êtes pas à l’origine de cette demande, vous pouvez ignorer ce message.
                """.formatted(resetLink));
        mailSender.send(message);
    }

    private boolean isLocalProfile() {
        String[] activeProfiles = environment.getActiveProfiles();
        return activeProfiles.length == 0
                ? Arrays.asList(environment.getDefaultProfiles()).contains("local")
                : Arrays.asList(activeProfiles).contains("local");
    }
}
