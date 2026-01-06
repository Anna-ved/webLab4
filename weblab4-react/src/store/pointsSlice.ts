import { createSlice, PayloadAction } from '@reduxjs/toolkit';

const loadStoredForm = () => ({
    x: localStorage.getItem('form_x') || '',
    y: parseFloat(localStorage.getItem('form_y') || '0') || 0,
    r: localStorage.getItem('form_r') || ''
});

export const pointsSlice = createSlice({
    name: 'points',
    initialState: loadStoredForm(),
    reducers: {
        setX: (state, action: PayloadAction<string>) => {
            state.x = action.payload;
            localStorage.setItem('form_x', action.payload);
        },
        setY: (state, action: PayloadAction<number>) => {
            state.y = action.payload;
            localStorage.setItem('form_y', action.payload.toString());
        },
        setR: (state, action: PayloadAction<string>) => {
            state.r = action.payload;
            localStorage.setItem('form_r', action.payload);
        },
        resetForm: (state) => {
            state.x = '';
            state.y = 0;
            state.r = '';
        }
    }
});

export const { setX, setY, setR, resetForm } = pointsSlice.actions;
export default pointsSlice.reducer;