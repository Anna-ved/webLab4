import React from 'react';
import { useDispatch } from 'react-redux';
import {resetForm} from '../store/pointsSlice';
import { logout } from '../store/authSlice';
import XInput from './XInput';
import YSelect from './YSpinner';
import RInput from './RInput';
import SubmitButton from './SubmitButton';
import AreaChart from './AreaChart';
import ResultsTable from './ResultsTable';
import {useGetPointsQuery} from "../store/api";
import { useSelector } from 'react-redux';

export default function MainPage() {
    const dispatch = useDispatch();
    const isAuth = useSelector((s: any) => s.auth.isAuthenticated);
    const { data: points = [] } = useGetPointsQuery(undefined, {
        skip: !isAuth
    });

    const handleLogout = () => {
        dispatch(logout());
        dispatch(resetForm());
    };
    return (
        <>
            <header className="header">
                <h2>Ведерникова Анна Васильевна</h2>
                <h2>Группа: P3209</h2>
                <h2>Вариант: 724</h2>
            </header>

            <button className="logout-btn" onClick={handleLogout}>
                Выйти
            </button>

            <div className="main-content">
                <div className="glass-container users-choice">
                    <XInput />
                    <YSelect />
                    <RInput />
                    <SubmitButton />
                </div>

                <div className="glass-container graph">
                    <AreaChart points={points} />
                </div>

                <div className="table-container">
                    <ResultsTable points={points} />
                </div>
            </div>
        </>
    );
}