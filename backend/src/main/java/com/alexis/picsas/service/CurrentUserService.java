package com.alexis.picsas.service;

import com.alexis.picsas.persistence.entity.CustomerEntity;
import com.alexis.picsas.persistence.repository.CustomerRepository;
import com.alexis.picsas.service.exception.CustomerNotExists;
import com.alexis.picsas.web.config.JwtPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.User;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CurrentUserService {
    private final CustomerRepository customerRepository;

    public CustomerEntity getCurrentCustomer(){
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        assert authentication != null;
        User user = (User) authentication.getPrincipal();
        assert user != null;
        return customerRepository
                .findByUserUsername(user.getUsername())
                .orElseThrow(()-> new CustomerNotExists(user.getUsername()));
    }
    public String getCurrentClientId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || !(auth.getPrincipal() instanceof JwtPrincipal principal)) {
            throw new IllegalStateException("No hay cliente autenticado en el contexto");
        }
        if (principal.clientId() == null || principal.clientId().isBlank()) {
            throw new IllegalStateException("El token no contiene client_id");
        }
        return principal.clientId();
    }
}
