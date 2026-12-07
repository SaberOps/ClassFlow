package com.classflow.backendspringboot.admin.requestdocument;

import com.classflow.backendspringboot.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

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
    public List<AdminRequestDocumentService.RequestDocumentItem> list() {
        return service.list();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AdminRequestDocumentService.RequestDocumentItem create(
            Authentication auth, @Valid @RequestBody RequestDocumentRequest request) {
        return service.create(requireAdminId(auth), request.toServiceRequest());
    }

    @PutMapping("/{id}")
    public AdminRequestDocumentService.RequestDocumentItem update(
            Authentication auth, @PathVariable long id, @Valid @RequestBody RequestDocumentRequest request) {
        return service.update(requireAdminId(auth), id, request.toServiceRequest());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable long id) {
        service.delete(id);
    }

    private long requireAdminId(Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) throw new AccessDeniedException("Not authenticated");
        return users.findByEmailIgnoreCaseAndDeletedAtIsNull(auth.getName())
                .filter(user -> user.getRole() == com.classflow.backendspringboot.user.Role.ADMIN)
                .orElseThrow(() -> new AccessDeniedException("Admin account not found")).getId();
    }

    public record RequestDocumentRequest(
            @NotBlank @Size(max = 200) String title,
            @Size(max = 5000) String description,
            @Size(max = 255) String fileName,
            @Size(max = 500) String fileUrl) {
        AdminRequestDocumentService.RequestDocumentRequest toServiceRequest() {
            return new AdminRequestDocumentService.RequestDocumentRequest(title, description, fileName, fileUrl);
        }
    }
}
