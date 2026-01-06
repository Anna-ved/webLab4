import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import LoginPage from './components/LoginPage';
import MainPage from './components/MainPage';
import { login } from './store/authSlice';

export default function App() {
    const dispatch = useDispatch();
    const isAuth = useSelector((s: any) => s.auth.isAuthenticated);

    useEffect(() => {
        fetch("/webLab4-1.0-SNAPSHOT/api/user", {
            credentials: "include"
        }).then(res => {
            if (res.ok) {
                dispatch(login({ username: "session", userId: 0 }));
            }
        });
    }, []);

    return isAuth ? <MainPage /> : <LoginPage />;
}
