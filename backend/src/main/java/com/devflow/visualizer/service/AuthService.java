package com.devflow.visualizer.service;

import com.devflow.visualizer.dto.AuthRequest;
import com.devflow.visualizer.dto.AuthResponse;
import com.devflow.visualizer.model.User;
import com.devflow.visualizer.repository.UserRepository;
import com.devflow.visualizer.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;

    public AuthResponse register(AuthRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            return AuthResponse.builder()
                    .message("User already exists")
                    .build();
        }

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .build();
        userRepository.save(user);

        String token = jwtService.generateToken(user.getEmail());
        return AuthResponse.builder()
                .message("User registered successfully")
                .token(token)
                .email(user.getEmail())
                .build();
    }

    public AuthResponse login(AuthRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElse(null);

        if (user == null || !passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            return AuthResponse.builder()
                    .message("Invalid credentials")
                    .build();
        }

        String token = jwtService.generateToken(user.getEmail());
        return AuthResponse.builder()
                .message("Login successful")
                .token(token)
                .email(user.getEmail())
                .build();
    }
}
