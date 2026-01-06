import React, {useState, useEffect} from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { useAddPointMutation } from '../store/api';

export default function SubmitButton() {
    const [addPoint] = useAddPointMutation();
    const { x, y, r } = useSelector((state: RootState) => state.points);
    const [error, setError] = useState<string>('');

    useEffect(() => {
        if (error) {
            const timer = setTimeout(() => {
                setError('');
            }, 2000);

            return () => clearTimeout(timer);
        }
    }, [error]);

    const sendPoint = async () => {
        const xNum = parseFloat(x);
        const rNum = parseFloat(r);

        if (!x || !r || isNaN(xNum) || isNaN(rNum) || y === undefined) {
            setError('Заполните все поля!');
            return;
        }

        try {
            await addPoint({ x: xNum, y, r: rNum }).unwrap();

        } catch (error) {
            console.error('Ошибка отправки точки: ', error);
        }
    };

    return (
        <div style={{ position: 'relative' }}>
            <button
                onClick={sendPoint}
                className="glass-button"
                style={{ width: '100%' }}
            >
                Проверить точку
            </button>
            {error && (
                <div style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    marginTop: '10px',
                    padding: '15px',
                    background: 'rgba(255, 107, 107, 0.15)',
                    backdropFilter: 'blur(40px)',
                    border: '1px solid rgba(255, 107, 107, 0.3)',
                    borderRadius: '15px',
                    color: '#ffccf2',
                    textAlign: 'center',
                    fontSize: '16px',
                    zIndex: 1000
                }}>
                    {error}
                </div>
            )}
        </div>
    );
}