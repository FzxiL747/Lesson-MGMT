package com.lessonmgmt.controller;

import com.lessonmgmt.dto.LoginResponse;
import com.lessonmgmt.security.AppUserDetails;
import com.lessonmgmt.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final AuthService authService;

    @GetMapping("/me")
    public LoginResponse.UserDto getMe(@AuthenticationPrincipal AppUserDetails userDetails) {
        return authService.getMe(userDetails.getUser().getId());
    }
}
