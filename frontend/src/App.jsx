import './App.css'
import{BrowserRouter as Router, Routes, Route} from "react-router-dom";
import LoginPage from './components/LoginPage';
import LandingPage from './components/LandingPage';
import ProfileSelection from './components/Usercomponents/ProfileSelection.jsx'
import ProtectedRoute from './components/ProtectedRoute'
import ProfileSettings from "./components/Usercomponents/ProfilSettings.jsx";
import HomePage from "./components/Usercomponents/HomePage.jsx";
import ProfileManagement from "./components/Usercomponents/ProfileManagement.jsx";
import VideoPlayer from "./components/Usercomponents/VideoPlayer.jsx";
import TorrentPage from "./components/Usercomponents/TorrentPage.jsx";





function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage/>} />

                {/*Protected Routes go down here*/}

                <Route path="/Homepage" element={
                    <ProtectedRoute>
                        <HomePage />
                    </ProtectedRoute>
                } />
                <Route path="/Profiles" element={
                    <ProtectedRoute>
                        <ProfileSelection />
                    </ProtectedRoute>
                } />
                <Route path="/Profil-Settings" element={
                    <ProtectedRoute>
                        <ProfileSettings />
                    </ProtectedRoute>
                } />
                <Route path="/manage-profiles" element={
                    <ProtectedRoute>
                        <ProfileManagement />
                    </ProtectedRoute>
                } />
                <Route path="/Movie/:id" element={
                    <ProtectedRoute>
                        <VideoPlayer />
                    </ProtectedRoute>
                } />
                <Route path="/torrent" element={
                    <ProtectedRoute>
                        <TorrentPage />
                    </ProtectedRoute>
                } />




            </Routes>
        </Router>
    )
}
export default App


