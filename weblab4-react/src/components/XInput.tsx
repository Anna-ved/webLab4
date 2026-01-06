import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setX } from '../store/pointsSlice';
import { RootState } from '../store';

export default function XInput() {
    const dispatch = useDispatch();
    const x = useSelector((state: RootState) => state.points.x);
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;

        if (val === '' || val === '-' || val === '-.' || /^-?\d*\.?\d*$/.test(val)) {
            if (val === '' || val === '-' || val === '-.' || val === '.') {
                dispatch(setX(val));
            } else {
                const num = parseFloat(val);
                if (!isNaN(num) && num >= -3 && num <= 3) {
                    const rounded = Math.round(num * 100) / 100;
                    dispatch(setX(rounded.toString()));
                }
            }
        }
    };

    return (
        <div>
            <label>Введите X</label>
            <input
                type="text"
                className="glass-input"
                value={x}
                onChange={handleChange}
                placeholder="например: 1.5"
            />
        </div>
    );
}