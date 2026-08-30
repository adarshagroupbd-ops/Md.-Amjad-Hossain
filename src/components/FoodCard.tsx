import React, { useState } from 'react';
import { MenuItem } from '../types';
import { toBengaliNumber, generatePlaceholderSvg, getDriveImageUrl } from '../utils/imageHelper';
import { Plus, Minus, ShoppingBag, Sparkles } from 'lucide-react';

interface FoodCardProps {
  item: MenuItem;
  quantity: number;
  onUpdateQuantity: (id: string, delta: number) => void;
  isFeatured?: boolean;
}

export const FoodCard: React.FC<FoodCardProps> = ({
  item,
  quantity,
  onUpdateQuantity,
  isFeatured = false,
}) => {
  const [imgSrc, setImgSrc] = useState<string>(() => {
    if (item.image) return item.image;
    if (item.driveId) return getDriveImageUrl(item.driveId);
    return generatePlaceholderSvg(item.name);
  });

  const handleImageError = () => {
    setImgSrc(generatePlaceholderSvg(item.name));
  };

  // Featured Hero Bento Card Layout (2-column span on medium/large screens)
  if (isFeatured) {
    return (
      <div className="col-span-1 md:col-span-2 md:row-span-2 bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col group">
        <div className="h-52 sm:h-64 md:h-72 bg-gradient-to-br from-amber-100 via-orange-50 to-amber-200 relative flex items-center justify-center overflow-hidden">
          <img
            src={imgSrc}
            alt={item.name}
            onError={handleImageError}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            loading="lazy"
          />
          <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-bold text-orange-600 shadow-xs flex items-center gap-1.5 border border-orange-100">
            <Sparkles className="w-3.5 h-3.5 text-orange-500" />
            <span>সেরা অফার</span>
          </div>
          {item.category && (
            <div className="absolute top-4 right-4 bg-gray-900/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium text-white shadow-xs">
              {item.category}
            </div>
          )}
        </div>

        <div className="p-6 flex-1 flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2 group-hover:text-green-700 transition-colors">
              {item.name}
            </h2>
            <p className="text-gray-500 text-sm leading-relaxed line-clamp-3">
              {item.description || 'খাসির নরম মাংস ও সুবাসিত বাসমতী চালের পারফেক্ট কম্বিনেশন।'}
            </p>
          </div>

          <div className="flex items-center justify-between mt-2 pt-3 border-t border-gray-100">
            <div>
              <span className="text-xs text-gray-400 block font-semibold">মূল্য</span>
              <span className="text-2xl sm:text-3xl font-extrabold text-green-700">
                ৳{toBengaliNumber(item.price)}
              </span>
            </div>

            {quantity > 0 ? (
              <div className="flex items-center bg-gray-100 rounded-2xl p-1.5 gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={() => onUpdateQuantity(item.id, -1)}
                  className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center bg-white hover:bg-gray-50 text-gray-800 rounded-xl shadow-xs font-bold cursor-pointer transition-all active:scale-95"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-bold text-base sm:text-lg px-1 text-gray-900 min-w-[20px] text-center">
                  {toBengaliNumber(quantity)}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateQuantity(item.id, 1)}
                  className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center bg-white hover:bg-gray-50 text-gray-800 rounded-xl shadow-xs font-bold cursor-pointer transition-all active:scale-95"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onUpdateQuantity(item.id, 1)}
                className="bg-green-600 hover:bg-green-700 text-white px-5 sm:px-6 py-3 rounded-2xl font-bold text-sm sm:text-base flex items-center gap-2 shadow-sm shadow-green-600/20 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>অর্ডার করুন</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Standard Bento Card
  return (
    <div className="bg-white rounded-3xl p-4 sm:p-5 border border-gray-100 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between group">
      {/* Food Image inside styled bento container */}
      <div className="h-32 sm:h-36 bg-gray-50 rounded-2xl overflow-hidden relative mb-3 border border-gray-100 flex items-center justify-center">
        <img
          src={imgSrc}
          alt={item.name}
          onError={handleImageError}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
          loading="lazy"
        />
        {item.category && (
          <span className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur-xs text-gray-700 text-[11px] px-2 py-0.5 rounded-full font-semibold border border-gray-100 shadow-2xs">
            {item.category}
          </span>
        )}
      </div>

      {/* Food Info */}
      <div className="flex-1">
        <h3 className="font-bold text-base sm:text-lg text-gray-900 line-clamp-1 group-hover:text-green-700 transition-colors">
          {item.name}
        </h3>
        <p className="text-xs text-gray-400 line-clamp-1 mt-0.5">
          {item.description || 'সুস্বাদু ও স্বাস্থ্যকর রেসিপি'}
        </p>
      </div>

      {/* Footer / Price & Quick Add */}
      <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-gray-50">
        <span className="font-bold text-base sm:text-lg text-green-600">
          ৳{toBengaliNumber(item.price)}
        </span>

        {quantity > 0 ? (
          <div className="flex items-center bg-gray-100 rounded-full p-1 gap-1">
            <button
              type="button"
              onClick={() => onUpdateQuantity(item.id, -1)}
              className="w-7 h-7 flex items-center justify-center bg-white text-gray-700 rounded-full shadow-2xs hover:bg-gray-50 font-bold transition-all cursor-pointer"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="text-xs font-bold px-1.5 text-gray-900">
              {toBengaliNumber(quantity)}
            </span>
            <button
              type="button"
              onClick={() => onUpdateQuantity(item.id, 1)}
              className="w-7 h-7 flex items-center justify-center bg-white text-gray-700 rounded-full shadow-2xs hover:bg-gray-50 font-bold transition-all cursor-pointer"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onUpdateQuantity(item.id, 1)}
            className="bg-green-100 hover:bg-green-200 text-green-700 w-8 h-8 rounded-full flex items-center justify-center font-bold cursor-pointer transition-all active:scale-90"
            title="Add to cart"
            aria-label="Add to cart"
          >
            <Plus className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

