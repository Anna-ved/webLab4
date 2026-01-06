import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { login } from '../store/authSlice';
import axios from "axios";
import './LoginPage.css';
import { getOrCreateMockClientCertPem } from "../utils/deviceCert";
import { api } from '../store/api';

export default function LoginPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [isRegistering, setIsRegistering] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const dispatch = useDispatch();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');

        if (!username || !password) {
            setError('Введите логин и пароль');
            return;
        }

        try {
            const clientCertPem = await getOrCreateMockClientCertPem();
            const response = await axios.post(
                "http://localhost:8080/webLab4-1.0-SNAPSHOT/api/login",
                {
                    login: username,
                    password: password,
                    clientCert: clientCertPem
                },
                {
                    withCredentials: true
                }
            );


            const { userId, login: returnedLogin } = response.data;

            dispatch(login({
                username: returnedLogin || username,
                userId: userId
            }));
            dispatch(api.util.resetApiState());
        } catch (loginError: any) {
            if (loginError.response?.status === 401) {
                setIsRegistering(true);
                setError('Пользователь не найден. Хотите зарегистрироваться?');
            } else {
                setError('Ошибка подключения');
            }
        }
    };

    const handlePasswordlessLogin = async () => {
        setError('');
        setSuccessMessage('');

        if (!username) {
            setError('Введите логин');
            return;
        }

        try {
            const clientCertPem = await getOrCreateMockClientCertPem();
            const response = await axios.post(
                "http://localhost:8080/webLab4-1.0-SNAPSHOT/api/login/passwordless",
                {
                    login: username,
                    clientCert: clientCertPem
                },
                {
                    headers: {
                        "Content-Type": "application/json"
                    },
                    withCredentials: true
                },
            );

            const { userId, login: returnedLogin } = response.data;

            dispatch(login({
                username: returnedLogin || username,
                userId: userId
            }));
            dispatch(api.util.resetApiState());

            setSuccessMessage('Вход без пароля выполнен');

        } catch (err: any) {
            if (err.response?.status === 403) {
                setError('Это устройство не доверенное');
            } else if (err.response?.status === 404) {
                setError('Пользователь не найден');
            } else {
                setError('Ошибка входа без пароля');
            }
        }
    };


    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');

        if (!username || !password) {
            setError('Введите логин и пароль');
            return;
        }

        if (password !== confirmPassword) {
            setError('Пароли не совпадают');
            return;
        }

        if (password.length <= 3) {
            setError('Пароль должен быть не менее 3 символов');
            return;
        }

        try {
            const clientCertPem = await getOrCreateMockClientCertPem();
            await axios.post(
                'http://localhost:8080/webLab4-1.0-SNAPSHOT/api/register',
                { login: username, password },
                { withCredentials: true }
            );

            setSuccessMessage('Регистрация успешна! Выполняется вход...');

            setTimeout(async () => {
                try {
                    await axios.post(
                        'http://localhost:8080/webLab4-1.0-SNAPSHOT/api/login',
                        { login: username, password },
                        {
                            withCredentials: true,
                            headers: { "X-Client-Cert": clientCertPem },
                        }
                    );
                    dispatch(login({ username, userId: username }));
                } catch (loginError) {
                    setError('Ошибка входа после регистрации');
                }
            }, 1500);

        } catch (regError: any) {
            if (regError.response?.status === 400) {
                setError('Этот логин уже занят');
            } else {
                setError('Ошибка регистрации');
            }
        }
    };

    const switchToLogin = () => {
        setIsRegistering(false);
        setError('');
        setSuccessMessage('');
        setConfirmPassword('');
    };

    const switchToRegister = () => {
        setIsRegistering(true);
        setError('');
        setSuccessMessage('');
        setConfirmPassword('');
    };

    return (
        <div className="login-container">
            <div className="login-box">
                <div className="login-header">
                    <h1>Лабораторная работа №4</h1>
                    <h2>Ведерникова Анна Васильевна</h2>
                    <h3>P3209 • Вариант 724</h3>
                </div>

                <div className="form-switcher">
                    <button
                        onClick={switchToLogin}
                        className={`switch-btn ${!isRegistering ? 'active' : ''}`}
                    >
                        Вход
                    </button>
                    <button
                        onClick={switchToRegister}
                        className={`switch-btn ${isRegistering ? 'active' : ''}`}
                    >
                        Регистрация
                    </button>
                </div>
                <form
                    onSubmit={isRegistering ? handleRegister : handleLogin}
                    className="login-form"
                >
                    <div className="input-group">
                        <input
                            type="text"
                            placeholder="Логин"
                            value={username}
                            onChange={e => setUsername(e.target.value)}
                            required
                            className="belle-input"
                        />
                    </div>

                    <div className="input-group">
                        <input
                            type="password"
                            placeholder="Пароль"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            required
                            className="belle-input"
                        />
                    </div>

                    {isRegistering && (
                        <div className="input-group">
                            <input
                                type="password"
                                placeholder="Подтвердите пароль"
                                value={confirmPassword}
                                onChange={e => setConfirmPassword(e.target.value)}
                                required
                                className="belle-input"
                            />
                        </div>
                    )}

                    <button
                        type="submit"
                        className="belle-button submit-btn"
                    >
                        {isRegistering ? 'Зарегистрироваться' : 'Войти'}
                    </button>

                    <button
                        type="button"
                        className="belle-button submit-btn secondary"
                        onClick={handlePasswordlessLogin}
                    >
                        Войти без пароля
                    </button>

                    {error && (
                        <div className="message error-message">
                            {error}
                        </div>
                    )}

                    {successMessage && (
                        <div className="message success-message">
                            {successMessage}
                        </div>
                    )}

                    {!isRegistering && (
                        <div className="register-prompt">
                            Нет аккаунта?{' '}
                            <button
                                type="button"
                                onClick={switchToRegister}
                                className="link-btn"
                            >
                                Зарегистрируйтесь
                            </button>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
}