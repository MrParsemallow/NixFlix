"use client"

import { useRef, useEffect } from "react"
import ContentItem from "./ContentItem"



const ContentRow = ({ title, items }) => {
    const sliderRef = useRef(null)

    useEffect(() => {
        const slider = sliderRef.current

        const handleWheel = (e) => {
            if (e.deltaY !== 0) {
                e.preventDefault()
                slider.scrollLeft += e.deltaY
            }
        }

        slider.addEventListener("wheel", handleWheel, { passive: false })

        return () => {
            slider.removeEventListener("wheel", handleWheel)
        }
    }, [])

    return (
        <section className="content-row" aria-labelledby={`row-title-${title.replace(/\s+/g, '-')}`}>
            <h3 id={`row-title-${title.replace(/\s+/g, '-')}`} className="row-title">
                {title}
            </h3>
            <div
                className="content-slider"
                ref={sliderRef}
                role="region"
                aria-label={`${title} slider`}
                tabIndex={0} // allows keyboard focus for screen readers
            >
                <div className="content-grid" role="group">
                    {items.map((item) => (
                        <ContentItem key={item.id} item={item} />
                    ))}
                </div>
            </div>
        </section>
    )
}

export default ContentRow
