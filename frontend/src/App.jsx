
import { lazy, Suspense } from 'react';

import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from 'react-router-dom';

import Login from './pages/Login';
import Register from './pages/Register';
import BookParcel from './pages/BookParcel';
import MyParcels from './pages/MyParcels';

import ProtectedRoute from './components/ProtectedRoute';

// Load Agent Panel only when required
const AgentPanel = lazy(() => import('./pages/AgentPanel'));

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
                    path="/parcels"
                    element={
                        <ProtectedRoute allowedRoles={['customer']}>
                            <MyParcels />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/agent"
                    element={
                        <ProtectedRoute allowedRoles={['agent']}>
                            <Suspense fallback={
                                <div className="loading-message">
                                    Loading Agent Panel...
                                </div>
                            }>
                                <AgentPanel />
                            </Suspense>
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
