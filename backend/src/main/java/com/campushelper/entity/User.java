package com.campushelper.entity;

public class User {
    private String stuID;
    private String email;
    private String password;

    private String role;

    public User(){}

    public User(String stuID, String email, String password, String role){
        this.email = email;
        this.role = role;
        this.password = password;
        this.stuID = stuID;
    }

    public String getStuID() {
        return stuID;
    }

    public void setStuID(String stuID) {
        this.stuID = stuID;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}
