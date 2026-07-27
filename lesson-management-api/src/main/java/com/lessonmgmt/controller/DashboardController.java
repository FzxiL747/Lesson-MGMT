package com.lessonmgmt.controller;

import com.lessonmgmt.security.AppUserDetails;
import com.lessonmgmt.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/summary")
    public Map<String, Object> getSummary(@AuthenticationPrincipal AppUserDetails userDetails) {
        return dashboardService.getSummary(userDetails.getUser());
    }
}
