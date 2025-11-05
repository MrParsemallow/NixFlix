// src/App.jsx
import {useEffect, useState} from "react"
import { Link } from 'react-router-dom';
import "../styles/LandingPage.css"
import Footer from "./buildingblocks/Footer.jsx";
import { useNavigate } from "react-router-dom";


const features = [
    {
        title: "Unlimited Entertainment",
        description: "Watch thousands of movies and TV shows with no ads, anytime.",
        icon: "🎬",
    },
    {
        title: "Download & Watch Offline",
        description: "Save your favorites and watch them anywhere, even without internet.",
        icon: "📱",
    },
    {
        title: "Multiple Profiles",
        description: "Create profiles for different family members with personalized recommendations.",
        icon: "👥",
    },
]

const plans = [
    {
        name: "Basic",
        price: "$8.99",
        features: ["720p HD Quality", "1 Device", "No Downloads"],
        popular: false,
    },
    {
        name: "Standard",
        price: "$13.99",
        features: ["1080p Full HD", "2 Devices", "Downloads Available"],
        popular: true,
    },
    {
        name: "Premium",
        price: "$17.99",
        features: ["4K Ultra HD", "4 Devices", "Downloads Available"],
        popular: false,
    },
]

const faqs = [
    {
        question: "What is Nixflix?",
        answer:
            "Nixflix is a premium streaming service that offers a wide variety of award-winning TV shows, movies and documentaries on thousands of internet-connected devices.",
    },
    {
        question: "How much does Nixflix cost?",
        answer:
            "Watch Nixflix on your smartphone, tablet, Smart TV, laptop, or streaming device, all for one fixed monthly fee. Plans range from $8.99 to $17.99 a month.",
    },
    {
        question: "Can I cancel anytime?",
        answer:
            "Yes! No contracts, no cancellation fees, no commitments. You have the freedom to change your plan or cancel online at any time.",
    },
    {
        question: "What can I watch on Nixflix?",
        answer:
            "Nixflix has an extensive library of feature films, documentaries, TV shows, anime, award-winning Nixflix originals, and more.",
    },
]


function LandingPage() {
    const [expandedFaq, setExpandedFaq] = useState(null)
    const navigate = useNavigate()

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (token) {
            navigate("/Profiles");
        }
    }, [])

    return (
        <div className="min-h-screen bg-black text-white">
            <header className="absolute top-0 w-full z-50 px-4 md:px-16 py-6" role="banner">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl md:text-4xl font-bold text-yellow-500">NIXFLIX</h1>
                    <div className="flex items-center space-x-4">
                        <Link to={`/login`}>
                            <button className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold text-lg py-4 px-8 rounded whitespace-nowrap">
                                Sign In
                            </button>
                        </Link>
                    </div>
                </div>
            </header>

            <main>
                <section className="relative h-screen flex items-center justify-center" aria-labelledby="hero-heading">
                    <div
                        className="absolute inset-0 bg-cover bg-center"
                        style={{
                            background: "linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.8)), url('/placeholder.jpg')",
                        }}
                        aria-hidden="true"
                    />
                    <div className="relative z-10 text-center max-w-4xl px-4">
                        <h2 id="hero-heading" className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6">
                            Unlimited movies, TV shows, and more
                        </h2>
                        <p className="text-xl md:text-2xl mb-4 text-gray-200">Watch anywhere. Cancel anytime.</p>
                        <div className="w-full flex justify-center">
                            <div className="flex flex-col md:flex-row items-center justify-center gap-4">
                                <Link to={`/login`}>
                                    <button className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold text-lg py-4 px-8 rounded whitespace-nowrap">
                                        Get Started →
                                    </button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="py-20 px-4 md:px-16 bg-gray-900" aria-labelledby="features-heading">
                    <div className="w-full flex flex-col items-center">
                        <h3 id="features-heading" className="text-3xl md:text-4xl font-bold text-center mb-16 text-yellow-500">
                            Why Choose Nixflix?
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {features.map((feature, index) => (
                                <div
                                    key={index}
                                    className="bg-black/50 border border-gray-700 hover:border-yellow-500 transition-colors p-6 text-center rounded-lg w-[280px]"
                                >
                                    <div className="text-4xl mb-4" role="img" aria-label={feature.title}>{feature.icon}</div>
                                    <h4 className="text-xl font-semibold mb-3 text-yellow-500">{feature.title}</h4>
                                    <p className="text-gray-300">{feature.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="py-20 px-4 md:px-16 bg-black" aria-labelledby="pricing-heading">
                    <div className="w-full flex flex-col items-center text-center">
                        <h3 id="pricing-heading" className="text-3xl md:text-4xl font-bold text-center mb-4 text-yellow-500">Choose Your Plan</h3>
                        <p className="text-xl text-center mb-16 text-gray-300">No contracts, cancel anytime</p>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 justify-items-center">
                            {plans.map((plan, index) => (
                                <div
                                    key={index}
                                    className={`relative border rounded-lg p-8 text-center w-full ${
                                        plan.popular
                                            ? "bg-yellow-500/10 border-yellow-500 scale-105"
                                            : "bg-gray-900 border-gray-700"
                                    } hover:border-yellow-500 transition-all`}
                                >
                                    <h4 className="text-2xl font-bold mb-4 text-yellow-500">{plan.name}</h4>
                                    <div className="mb-6">
                                        <span className="text-4xl font-bold">{plan.price}</span>
                                        <span className="text-gray-400">/month</span>
                                    </div>
                                    <ul className="space-y-3 mb-8">
                                        {plan.features.map((feature, featureIndex) => (
                                            <li key={featureIndex} className="flex items-center justify-center">
                                                <span className="text-yellow-500 mr-2" aria-hidden="true">✓</span>
                                                <span className="text-gray-300">{feature}</span>
                                            </li>
                                        ))}
                                    </ul>
                                    <Link to={`/login`}>
                                        <button
                                            className={`w-full py-3 rounded ${
                                                plan.popular
                                                    ? "bg-yellow-500 hover:bg-yellow-600 text-black"
                                                    : "bg-gray-700 hover:bg-gray-600 text-white"
                                            }`}
                                        >
                                            Choose Plan
                                        </button>
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="py-20 px-4 md:px-16 bg-gray-900" aria-labelledby="faq-heading">
                    <div className="w-full flex flex-col items-center text-center">
                        <h3 id="faq-heading" className="text-3xl md:text-4xl font-bold mb-16 text-yellow-500">
                            Frequently Asked Questions
                        </h3>
                        <div className="w-full max-w-4xl space-y-4">
                            {faqs.map((faq, index) => (
                                <div key={index} className="bg-black border border-gray-700 rounded-lg">
                                    <button
                                        className="w-full p-6 text-left flex items-center justify-between hover:bg-gray-800 transition-colors rounded-lg"
                                        onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                                        aria-expanded={expandedFaq === index}
                                        aria-controls={`faq-${index}`}
                                    >
                                        <span className="text-xl font-semibold">{faq.question}</span>
                                        <span className={`text-yellow-500 text-2xl transition-transform ${expandedFaq === index ? "rotate-45" : ""}`}>
                                            +
                                        </span>
                                    </button>
                                    {expandedFaq === index && (
                                        <div id={`faq-${index}`} className="px-6 pb-6">
                                            <p className="text-gray-300 text-lg leading-relaxed">{faq.answer}</p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="py-20 px-4 md:px-16 bg-black" aria-labelledby="cta-heading">
                    <div className="w-full flex flex-col items-center text-center">
                        <h3 id="cta-heading" className="text-3xl md:text-4xl font-bold mb-6">Ready to watch?</h3>
                        <div className="flex flex-col md:flex-row items-center justify-center gap-4">
                            <Link to={`/login`}>
                                <button className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold text-lg py-4 px-8 rounded whitespace-nowrap">
                                    Get Started →
                                </button>
                            </Link>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    )
}

export default LandingPage
