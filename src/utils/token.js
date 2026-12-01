const KEY = 'taskflow-token';

export const setToken = (token) => {
  document.cookie = `${KEY}=${token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
};

export const getToken = () =>
  document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${KEY}=`))
    ?.split('=')[1];

export const removeToken = () => {
  document.cookie = `${KEY}=; path=/; max-age=0`;
};