package com.campushelper.common.utils;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import java.util.Date;
import java.util.Map;

public class JwtUtils {

    // 硬核秘钥，实际开发建议存入配置文件
    private static final String SIGN_KEY = "NJU_Software_Institute_Hardcore_Key";
    // 过期时间：12小时
    private static final Long EXPIRE_TIME = 43200000L;

    /**
     * 生成 JWT 令牌
     */
    public static String generateToken(Map<String, Object> claims) {
        return Jwts.builder()
                .addClaims(claims) // 载荷：通常存用户ID、学号等
                .signWith(SignatureAlgorithm.HS256, SIGN_KEY) // 签名算法
                .setExpiration(new Date(System.currentTimeMillis() + EXPIRE_TIME)) // 过期时间
                .compact();
    }

    /**
     * 解析 JWT 令牌
     */
    public static Claims parseToken(String token) {
        return Jwts.parser()
                .setSigningKey(SIGN_KEY)
                .parseClaimsJws(token)
                .getBody();
    }
}