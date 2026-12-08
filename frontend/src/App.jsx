
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/Login';
import Register from './pages/Register';
import BookParcel from './pages/BookParcel';
import ProtectedRoute from './components/ProtectedRoute';

function AgentPage() {
    return <h1>Agent Dashboard - Coming Soon</h1>;
}

function App() {

    return (
        <BrowserRouter>

            <Routes>

                <Route
                    path="/"
                    element={<Navigate to="/login" replace />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                <Route
                    path="/book"
                    element={
                        <ProtectedRoute allowedRoles={['customer']}>
                            <BookParcel />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/agent"
                    element={
                        <ProtectedRoute allowedRoles={['agent']}>
                            <AgentPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="*"
                    element={<Navigate to="/login" replace />}
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;
