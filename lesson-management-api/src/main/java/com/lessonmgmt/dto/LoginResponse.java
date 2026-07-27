package com.lessonmgmt.dto;

import com.lessonmgmt.entity.AppUser;
import lombok.AllArgsConstructor;
import lombok.Data;

/** Matches the TypeScript shape: { user: User, token: string } */
@Data
@AllArgsConstructor
public class LoginResponse {
    private UserDto user;
    private String token;

    @Data
    @AllArgsConstructor
    public static class UserDto {
        private Long id;
        private String fullName;
        private String email;
        private String role;
        private String phone;
        private String createdAt;
    }

    public static UserDto toDto(AppUser u) {
        return new UserDto(
            u.getId(),
            u.getFullName(),
            u.getEmail(),
            u.getRole().name(),
            u.getPhone(),
            u.getCreatedAt().toString()
        );
    }
}
