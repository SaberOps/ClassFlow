package com.classflow.backendspringboot.student.portal;

import com.classflow.backendspringboot.common.exception.NotFoundException;
import com.classflow.backendspringboot.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/request-documents")
@PreAuthorize("hasRole('ADMIN')")
public class AdminRequestDocumentController {
    private final AdminRequestDocumentService service;
    private final UserRepository users;

    public AdminRequestDocumentController(AdminRequestDocumentService service, UserRepository users) {
        this.service = service;
        this.users = users;
    }

    @GetMapping
    public List<AdminRequestDocumentService.RequestDocumentDto> list() {
        return service.list();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AdminRequestDocumentService.RequestDocumentDto create(
            Authentication authentication, @Valid @RequestBody RequestDocumentRequest request) {
        return service.create(request.title(), request.description(), request.fileUrl(),
                adminId(authentication));
    }

    @PutMapping("/{id}")
    public AdminRequestDocumentService.RequestDocumentDto update(
            Authentication authentication,
            @PathVariable long id,
            @Valid @RequestBody RequestDocumentRequest request) {
        return service.update(id, request.title(), request.description(), request.fileUrl(),
                adminId(authentication));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable long id) {
        service.delete(id);
    }

    private Long adminId(Authentication authentication) {
        return users.findByEmailIgnoreCaseAndDeletedAtIsNull(authentication.getName())
                .orElseThrow(() -> new NotFoundException("Account not found"))
                .getId();
    }

    public record RequestDocumentRequest(
            @NotBlank @Size(max = 200) String title,
            @Size(max = 4000) String description,
            @NotBlank @Size(max = 500) String fileUrl) {}
}
