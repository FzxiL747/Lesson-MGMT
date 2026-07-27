package com.lessonmgmt.service;

import com.lessonmgmt.dto.LoginRequest;
import com.lessonmgmt.dto.LoginResponse;
import com.lessonmgmt.entity.AppUser;
import com.lessonmgmt.repository.UserRepository;
import com.lessonmgmt.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public LoginResponse login(LoginRequest req) {
        AppUser user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));

        if (!passwordEncoder.matches(req.getPassword(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid credentials");
        }

        String token = jwtUtil.generateToken(user);
        return new LoginResponse(LoginResponse.toDto(user), token);
    }

    public LoginResponse.UserDto getMe(Long userId) {
        AppUser user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return LoginResponse.toDto(user);
    }
}
