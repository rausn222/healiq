export const getAccessToken = () => {
  return localStorage.getItem("id_token");
};

export const getRefreshToken = () => {
  return localStorage.getItem("refreshToken");
};

export const setTokens = (accessToken : string, refreshToken : string) => {
  localStorage.setItem("id_token", accessToken);
  localStorage.setItem("refreshToken", refreshToken);
};

export const clearTokens = () => {
  localStorage.removeItem("id_token");
  localStorage.removeItem("refreshToken");
};
