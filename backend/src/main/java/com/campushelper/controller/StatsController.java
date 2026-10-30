package com.campushelper.controller;

import com.campushelper.entity.Result;
import com.campushelper.service.StatsService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * 运营统计控制器
 */
@RestController
@RequiredArgsConstructor
@RequestMapping("/stats")
public class StatsController {

    private final StatsService statsService;

    @GetMapping("/summary")
    public Result<Map<String, Object>> summary() {
        return Result.success(statsService.summary());
    }
}
