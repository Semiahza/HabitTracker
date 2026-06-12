// src/context/AuthContext.jsx
// Global Cognito auth state — login, register, logout, current user

import { createContext, useContext, useState, useEffect } from "react";
import {
  AuthenticationDetails,
  CognitoUser,
  CognitoUserAttribute,
} from "amazon-cognito-identity-js";
import { cognitoUserPool } from "../api/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);       // Cognito user object
  const [userInfo, setUserInfo] = useState(null); // { email, sub, name }
  const [loading, setLoading] = useState(true);

  // Cek session yang sudah ada saat app load
  useEffect(() => {
    const currentUser = cognitoUserPool.getCurrentUser();
    if (!currentUser) {
      setLoading(false);
      return;
    }

    currentUser.getSession((err, session) => {
      if (err || !session.isValid()) {
        setLoading(false);
        return;
      }

      const claims = session.getIdToken().payload;
      setUser(currentUser);
      setUserInfo({
        email: claims.email,
        sub: claims.sub,
        name: claims.name || claims.email?.split("@")[0],
      });
      setLoading(false);
    });
  }, []);

  /**
   * Login dengan email & password
   * @returns {Promise<void>}
   */
  const login = (email, password) =>
    new Promise((resolve, reject) => {
      const authDetails = new AuthenticationDetails({
        Username: email,
        Password: password,
      });

      const cognitoUser = new CognitoUser({
        Username: email,
        Pool: cognitoUserPool,
      });

      cognitoUser.authenticateUser(authDetails, {
        onSuccess: (session) => {
          const claims = session.getIdToken().payload;
          setUser(cognitoUser);
          setUserInfo({
            email: claims.email,
            sub: claims.sub,
            name: claims.name || claims.email?.split("@")[0],
          });
          resolve(session);
        },
        onFailure: (err) => {
          reject(err);
        },
        newPasswordRequired: () => {
          reject(new Error("Perlu ganti password baru. Hubungi administrator."));
        },
      });
    });

  /**
   * Register akun baru
   * @returns {Promise<void>}
   */
  const register = (email, password, name) =>
    new Promise((resolve, reject) => {
      const attributes = [
        new CognitoUserAttribute({ Name: "email", Value: email }),
        new CognitoUserAttribute({ Name: "name", Value: name }),
      ];

      cognitoUserPool.signUp(email, password, attributes, null, (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });

  /**
   * Konfirmasi kode OTP dari email
   */
  const confirmSignUp = (email, code) =>
    new Promise((resolve, reject) => {
      const cognitoUser = new CognitoUser({
        Username: email,
        Pool: cognitoUserPool,
      });

      cognitoUser.confirmRegistration(code, true, (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });

  /**
   * Logout
   */
  const logout = () => {
    if (user) user.signOut();
    setUser(null);
    setUserInfo(null);
  };

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        userInfo,
        loading,
        isAuthenticated,
        login,
        register,
        confirmSignUp,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Hook untuk pakai auth di komponen manapun
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth harus dipakai di dalam AuthProvider");
  return ctx;
};
