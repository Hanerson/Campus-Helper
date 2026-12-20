package com.campushelper.mapper;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

/**
 * TracePulse 测试用的 Mapper：故意查询一张不存在的表，让 MyBatis 抛出真实的
 * 数据访问异常。只存在于 tentative-error 分支，不修改任何业务数据。
 */
@Mapper
public interface ErrorLabMapper {

    @Select("SELECT COUNT(*) FROM __error_lab_missing_table__")
    long countMissingTable();
}
