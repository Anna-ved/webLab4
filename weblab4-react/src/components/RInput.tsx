import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {setR} from '../store/pointsSlice';
import { RootState } from '../store';

export default function RInput() {
    const dispatch = useDispatch();
    const r = useSelector((state: RootState) => state.points.r);
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;

        if (val === '' || val === '-' || val === '-.' || /^-?\d*\.?\d*$/.test(val)) {
            if (val === '' || val === '-' || val === '-.' || val === '.') {
                dispatch(setR(val));
            } else {
                const num = parseFloat(val);
                if (!isNaN(num) && num >= -3 && num <= 3) {
                    const rounded = Math.round(num * 100) / 100;
                    dispatch(setR(rounded.toString()));
                }
            }
        }
    };

    return (
        <div>
            <label>Введите R</label>
            <input
                type="text"
                className="glass-input"
                value={r}
                onChange={handleChange}
                placeholder="например: 2"
            />
        </div>
    );
}