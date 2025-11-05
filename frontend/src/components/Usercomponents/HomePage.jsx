"use client"

import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from "react"
import Header from "../buildingblocks/Header.jsx"
import Hero from "../buildingblocks/Hero"
import ContentRow from "../buildingblocks/ContentRow"
import Footer from "../buildingblocks/Footer"
import * as apiService from '../../services/apiServices';
import "../../styles/HomePage.css"
import "../../styles/profile-selection.css"

function HomePage() {


    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
    const [Profile, setProfile] = useState(null);
    const [Movies, setMovies] = useState([]);
    const [Content, setContent] = useState(null);
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    // Function to fetch all users from API
    const fetchUsers = async () => {

        const token = localStorage.getItem('token');
        const id = localStorage.getItem('Profid');

        try {
            const data = await apiService.getProfile(token, id); // Fetch users via service

            setProfile(data); // Update state with retrieved users
        } catch (error) {

            console.error('Fetch users error:', error);
            navigate('/Profiles'); // Redirect to login on failure
        }
    };

    const fetchMovies = async () => {
        setLoading(true);
        try {
            const dataA = await apiService.getMoviesfillAction();
            const dataD = await apiService.getMoviesfillDrama();
            const dataC = await apiService.getMoviesfillComedy();

            const transformed = [
                {
                    title: 'Action',
                    items: dataA.results.map((item) => ({
                        id: item?.id || "",
                        title: item.originalTitleText?.text || "Untitled",
                        thumbnail: item.primaryImage?.url || "",
                    })),
                },
                {
                    title: 'Drama',
                    items: dataD.results.map((item) => ({
                        id: item?.id || "",
                        title: item.originalTitleText?.text || "Untitled",
                        thumbnail: item.primaryImage?.url || "",
                    })),
                },
                {
                    title: 'Comedy',
                    items: dataC.results.map((item) => ({
                        id: item?.id || "",
                        title: item.originalTitleText?.text || "Untitled",
                        thumbnail: item.primaryImage?.url || "",
                    })),
                },
            ];
            setContent(transformed);

        } catch (error) {
            console.error('Fetch Movie error:', error);
        }
        finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        fetchUsers();
        fetchMovies();
    }, []);


    // Sample data for content rows


    return (
        <div className="app">
            <Header
                isMobileMenuOpen={isMobileMenuOpen}
                setIsMobileMenuOpen={setIsMobileMenuOpen}
                selectedProfile={Profile}
                setMovies={setMovies}


            />
            <Hero />
            <main className="main-content">
                {loading ? (
                    <div>Loading content...</div> // Or use a spinner
                ) : (
                Movies && Movies.length > 0
                    ? Movies.map((section, index) => (
                        <ContentRow key={index} title={section.title} items={section.items} />
                    ))
                    : (Content || []).map((section, index) => (
                        <ContentRow key={index} title={section.title} items={section.items} />
                    ))
                    )}
            </main>
            <Footer />
        </div>
    )
}

export default HomePage
