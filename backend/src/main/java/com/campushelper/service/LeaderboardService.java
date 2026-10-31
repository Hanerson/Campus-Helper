package com.campushelper.service;

import com.campushelper.entity.UserProfile;
import com.campushelper.mapper.UserProfileMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class LeaderboardService {

    private final UserProfileMapper userProfileMapper;

    /**
     * 获取排行榜数据
     * @param type 排行榜类型: score-积分排名, tasks-接单数量排名, composite-综合排名
     * @param limit 返回数量
     * @return 排行榜数据
     */
    @Cacheable(cacheNames = "leaderboard", key = "'board:' + #type + ':' + #limit")
    public Map<String, Object> getLeaderboard(String type, int limit) {
        Map<String, Object> result = new HashMap<>();
        List<UserProfile> users;

        switch (type) {
            case "score":
                users = userProfileMapper.getTopByScore(limit);
                result.put("type", "score");
                result.put("typeName", "积分排行");
                break;
            case "tasks":
                users = userProfileMapper.getTopByTasksCompleted(limit);
                result.put("type", "tasks");
                result.put("typeName", "接单数量排行");
                break;
            case "composite":
            default:
                users = userProfileMapper.getTopByCompositeScore(limit);
                result.put("type", "composite");
                result.put("typeName", "综合排行");
                break;
        }

        // 为每个用户添加排名和综合得分
        List<Map<String, Object>> userList = new ArrayList<>();
        for (int i = 0; i < users.size(); i++) {
            UserProfile user = users.get(i);
            // 计算综合得分
            double compositeScore = (user.getScore() / 10.0 * 0.3) + user.getTasksCompleted();
            // 保留两位小数
            compositeScore = Math.round(compositeScore * 100.0) / 100.0;
            
            Map<String, Object> userData = new HashMap<>();
            userData.put("rank", i + 1);
            userData.put("stuId", user.getStuId());
            userData.put("nickname", user.getNickname());
            userData.put("avatarUrl", user.getAvatarUrl());
            userData.put("score", user.getScore());
            userData.put("tasksCompleted", user.getTasksCompleted());
            userData.put("compositeScore", compositeScore);
            
            userList.add(userData);
        }

        result.put("users", userList);
        result.put("total", userList.size());

        log.info("获取{}排行榜，共{}条数据", result.get("typeName"), userList.size());
        return result;
    }

    /**
     * 获取首页展示的TOP3（综合排名）
     */
    @Cacheable(cacheNames = "leaderboard", key = "'top3'")
    public List<Map<String, Object>> getTop3ForHome() {
        List<UserProfile> topUsers = userProfileMapper.getTopByCompositeScore(3);
        List<Map<String, Object>> result = new ArrayList<>();

        for (int i = 0; i < topUsers.size(); i++) {
            UserProfile user = topUsers.get(i);
            double compositeScore = (user.getScore() / 10.0 * 0.3) + user.getTasksCompleted();
            compositeScore = Math.round(compositeScore * 100.0) / 100.0;

            Map<String, Object> userData = new HashMap<>();
            userData.put("rank", i + 1);
            userData.put("nickname", user.getNickname());
            userData.put("avatarUrl", user.getAvatarUrl());
            userData.put("score", user.getScore());
            userData.put("tasksCompleted", user.getTasksCompleted());
            userData.put("compositeScore", compositeScore);

            result.add(userData);
        }

        return result;
    }

    @CacheEvict(cacheNames = "leaderboard", allEntries = true)
    public void evictLeaderboards() {
    }
}
