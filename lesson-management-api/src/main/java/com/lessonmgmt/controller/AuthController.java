package com.lessonmgmt.controller;

import com.lessonmgmt.dto.LoginRequest;
import com.lessonmgmt.dto.LoginResponse;
import com.lessonmgmt.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest req) {
        return authService.login(req);
    }
}
