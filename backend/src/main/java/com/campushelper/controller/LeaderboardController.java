package com.campushelper.controller;

import com.campushelper.entity.Result;
import com.campushelper.service.LeaderboardService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/leaderboard")
@RequiredArgsConstructor
@Slf4j
public class LeaderboardController {

    private final LeaderboardService leaderboardService;

    /**
     * 获取排行榜数据
     * @param type 排行榜类型: score-积分排名, tasks-接单数量排名, composite-综合排名
     * @param limit 返回数量，默认50
     */
    @GetMapping("/list")
    public Result<Map<String, Object>> getLeaderboard(
            @RequestParam(defaultValue = "composite") String type,
            @RequestParam(defaultValue = "50") int limit) {
        
        log.info("获取排行榜数据，类型: {}, 数量: {}", type, limit);
        
        // 限制最大数量为100
        if (limit > 100) {
            limit = 100;
        }
        
        Map<String, Object> data = leaderboardService.getLeaderboard(type, limit);
        return Result.success(data);
    }

    /**
     * 获取首页展示的TOP3（综合排名）
     */
    @GetMapping("/top3")
    public Result<List<Map<String, Object>>> getTop3() {
        log.info("获取首页TOP3排行榜");
        
        List<Map<String, Object>> top3 = leaderboardService.getTop3ForHome();
        return Result.success(top3);
    }
}
