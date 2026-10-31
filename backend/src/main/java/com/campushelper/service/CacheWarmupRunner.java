package com.campushelper.service;

import com.campushelper.entity.TaskCategory;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class CacheWarmupRunner implements ApplicationRunner {

    private final TaskQueryService taskQueryService;
    private final LeaderboardService leaderboardService;
    private final TaskCategory[] categories = TaskCategory.values();

    @Override
    public void run(ApplicationArguments args) {
        try {
            for (int page = 1; page <= 3; page++) {
                taskQueryService.getAvailableTasks(page, 10);
            }
            for (TaskCategory category : categories) {
                taskQueryService.getTasksByCategory(category.label(), 1, 10);
            }
            leaderboardService.getLeaderboard("composite", 50);
            leaderboardService.getTop3ForHome();
            log.info("缓存预热完成");
        } catch (Exception e) {
            log.warn("缓存预热跳过：{}", e.getMessage());
        }
    }
}
