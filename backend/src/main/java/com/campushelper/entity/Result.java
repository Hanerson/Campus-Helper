package com.campushelper.entity;

import lombok.Data;

/**
 * 统一响应结果封装
 */
@Data
public class Result<T> {

    // 响应码：200成功，400客户端错误，401未授权，500服务器错误
    private int code;
    // 提示信息
    private String msg;
    // 返回的数据
    private T data;

    // 成功（无数据）
    public static <T> Result<T> success() {
        return success(null);
    }

    // 成功（带数据）
    public static <T> Result<T> success(T data) {
        Result<T> result = new Result<>();
        result.setCode(200);
        result.setMsg("操作成功");
        result.setData(data);
        return result;
    }

    // 失败（默认500）
    public static <T> Result<T> error(String msg) {
        return error(500, msg);
    }
    
    // 失败（指定错误码）
    public static <T> Result<T> error(int code, String msg) {
        Result<T> result = new Result<>();
        result.setCode(code);
        result.setMsg(msg);
        return result;
    }
}