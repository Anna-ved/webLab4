import { useDispatch, useSelector } from 'react-redux';
import { setY } from '../store/pointsSlice';
import { RootState } from '../store';

export default function YSelect() {
    const dispatch = useDispatch();
    const y = useSelector((state: RootState) => state.points.y);

    return (
        <div>
            <label>Выберите Y</label>
            <select value={y} onChange={e => dispatch(setY(Number(e.target.value)))}>
                {[ -5, -4, -3, -2, -1, 0, 1, 2, 3 ].map(v => (
                    <option key={v} value={v}>{v}</option>
                ))}
            </select>
        </div>
    );
}