package com.campushelper.mapper;

import com.campushelper.entity.Task;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface TaskAccepterMapper {

    /**
     * 分页查询所有未过期的任务（按创建时间倒序）
     * @param offset 偏移量
     * @param limit 每页数量
     * @return 任务列表
     */
    @Select("SELECT * FROM task WHERE end_time > NOW() AND completion_status = 0 ORDER BY created_at DESC LIMIT #{offset}, #{limit}")
    List<Task> getAvailableTasks(@Param("offset") int offset, @Param("limit") int limit);

    /**
     * 统计所有未过期的任务总数
     * @return 任务总数
     */
    @Select("SELECT COUNT(*) FROM task WHERE end_time > NOW() AND completion_status = 0")
    int countAvailableTasks();

    /**
     * 根据ID查询任务详情（包含已下架任务，由服务层决定可见性）
     * @param id 任务ID
     * @return 任务详情
     */
    @Select("SELECT * FROM task WHERE id = #{id}")
    Task getById(@Param("id") Long id);

    /**
     * 根据ID加锁查询任务（用于评价等需要串行化的写路径）
     * @param id 任务ID
     * @return 任务详情
     */
    @Select("SELECT * FROM task WHERE id = #{id} FOR UPDATE")
    Task getByIdForUpdate(@Param("id") Long id);

    /**
     * 根据ID查询公开可见的任务详情（排除已下架任务）
     * @param id 任务ID
     * @return 任务详情
     */
    @Select("SELECT * FROM task WHERE id = #{id} AND completion_status <> 5")
    Task getPublicById(@Param("id") Long id);

    /**
     * 分页查询加急任务
     * @param offset 偏移量
     * @param limit 每页数量
     * @return 加急任务列表
     */
    @Select("SELECT * FROM task WHERE is_urgent = 1 AND end_time > NOW() AND completion_status = 0 ORDER BY created_at DESC LIMIT #{offset}, #{limit}")
    List<Task> getUrgentTasks(@Param("offset") int offset, @Param("limit") int limit);

    /**
     * 统计加急任务总数
     * @return 加急任务总数
     */
    @Select("SELECT COUNT(*) FROM task WHERE is_urgent = 1 AND end_time > NOW() AND completion_status = 0")
    int countUrgentTasks();

    /**
     * 根据分类查询任务
     * @param category 分类
     * @param offset 偏移量
     * @param limit 每页数量
     * @return 任务列表
     */
    @Select("SELECT * FROM task WHERE category = #{category} AND end_time > NOW() AND completion_status = 0 ORDER BY created_at DESC LIMIT #{offset}, #{limit}")
    List<Task> getTasksByCategory(@Param("category") String category, 
                                   @Param("offset") int offset, 
                                   @Param("limit") int limit);

    /**
     * 统计指定分类的任务总数
     * @param category 分类
     * @return 任务总数
     */
    @Select("SELECT COUNT(*) FROM task WHERE category = #{category} AND end_time > NOW() AND completion_status = 0")
    int countTasksByCategory(@Param("category") String category);

    /**
     * 搜索任务（标题或描述包含关键词）
     * @param keyword 搜索关键词
     * @param offset 偏移量
     * @param limit 每页数量
     * @return 任务列表
     */
    @Select("SELECT * FROM task WHERE (title LIKE CONCAT('%', #{keyword}, '%') OR description LIKE CONCAT('%', #{keyword}, '%')) " +
            "AND end_time > NOW() AND completion_status = 0 ORDER BY created_at DESC LIMIT #{offset}, #{limit}")
    List<Task> searchTasks(@Param("keyword") String keyword, 
                           @Param("offset") int offset, 
                           @Param("limit") int limit);

    /**
     * 统计搜索结果总数
     * @param keyword 搜索关键词
     * @return 任务总数
     */
    @Select("SELECT COUNT(*) FROM task WHERE (title LIKE CONCAT('%', #{keyword}, '%') OR description LIKE CONCAT('%', #{keyword}, '%')) " +
            "AND end_time > NOW() AND completion_status = 0")
    int countSearchResults(@Param("keyword") String keyword);
}
