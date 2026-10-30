package com.campushelper.service;

import com.campushelper.mapper.StatsMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Map;

/**
 * 运营统计服务
 */
@Service
@RequiredArgsConstructor
public class StatsService {

    private final StatsMapper statsMapper;

    public Map<String, Object> summary() {
        return Map.of(
                "totalTasks", statsMapper.countAllTasks(),
                "completedTasks", statsMapper.countCompletedTasks(),
                "recentTasks", statsMapper.countRecentTasks(),
                "activeUsers", statsMapper.countActiveUsers(),
                "averageRating", Math.round(statsMapper.averageRating() * 10) / 10.0
        );
    }
}
