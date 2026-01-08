"use client";

import Image from "next/image";
import { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, FreeMode, Thumbs } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/free-mode";
import "swiper/css/thumbs";

interface ProductGalleryProps {
    images: string[];
    productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
    const [thumbsSwiper, setThumbsSwiper] = useState<SwiperType | null>(null);
    const [activeIndex, setActiveIndex] = useState(0);

    // Ensure we have at least one image
    const galleryImages = images.length > 0
        ? images
        : ['https://images.unsplash.com/photo-1510130387422-82bed34b37e9?w=800&h=1000&fit=crop'];

    return (
        <div className="product-gallery">
            {/* Main Image - Mobile Swiper */}
            <div className="lg:hidden">
                <Swiper
                    modules={[Pagination]}
                    pagination={{ clickable: true }}
                    onSlideChange={(swiper) => setActiveIndex(swiper.activeIndex)}
                    className="aspect-[3/4] bg-[var(--bg-secondary)]"
                >
                    {galleryImages.map((src, i) => (
                        <SwiperSlide key={i}>
                            <div className="relative w-full h-full">
                                <Image
                                    src={src}
                                    alt={`${productName} - Image ${i + 1}`}
                                    fill
                                    className="object-cover"
                                    priority={i === 0}
                                />
                            </div>
                        </SwiperSlide>
                    ))}
                </Swiper>
            </div>

            {/* Desktop Layout - Thumbnails + Main */}
            <div className="hidden lg:grid lg:grid-cols-[80px_1fr] lg:gap-4">
                {/* Thumbnails */}
                <div className="flex flex-col gap-3">
                    {galleryImages.map((src, i) => (
                        <button
                            key={i}
                            onClick={() => setActiveIndex(i)}
                            className={`relative aspect-[3/4] overflow-hidden border-2 transition-colors ${activeIndex === i ? 'border-black' : 'border-transparent hover:border-gray-300'
                                }`}
                        >
                            <Image
                                src={src}
                                alt={`Thumbnail ${i + 1}`}
                                fill
                                className="object-cover"
                            />
                        </button>
                    ))}
                </div>

                {/* Main Image */}
                <div className="relative aspect-[3/4] bg-[var(--bg-secondary)] overflow-hidden">
                    <Image
                        src={galleryImages[activeIndex]}
                        alt={productName}
                        fill
                        className="object-cover"
                        priority
                    />
                </div>
            </div>
        </div>
    );
}
