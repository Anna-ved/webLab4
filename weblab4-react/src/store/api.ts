import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

interface Point {
    id: number;
    x: number;
    y: number;
    r: number;
    hit: boolean;
    timestamp: string;
}

interface NewPoint {
    x: number;
    y: number;
    r: number;
}

export const api = createApi({
    reducerPath: 'api',
    baseQuery: fetchBaseQuery({
        baseUrl: 'http://localhost:8080/webLab4-1.0-SNAPSHOT/api',
        credentials: 'include'
    }),
    tagTypes: ['Points'],
    endpoints: (builder) => ({
        getPoints: builder.query<Point[], void>({
            query: () => '/points',
            providesTags: ['Points']
        }),
        addPoint: builder.mutation<Point, NewPoint>({
            query: (point) => ({
                url: '/points',
                method: 'POST',
                body: point
            }),
            invalidatesTags: ['Points']
        })
    })
});

export const { useGetPointsQuery, useAddPointMutation } = api;