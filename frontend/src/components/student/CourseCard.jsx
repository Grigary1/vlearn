import React, { useContext } from "react";
import { assets } from "../../assets/assets";
import { AppContext } from "../../context/AppContext";
import { Link } from "react-router-dom";

const CourseCard = ({ course }) => {
  const { currency } = useContext(AppContext);

  const rating = course.avgRating || 0;
  const roundedRating = Math.floor(rating);

  return (
    <Link
      to={`/course/${course.id}`}
      onClick={() =>
        window.scrollTo({
          top: 0,
          behavior: "smooth",
        })
      }
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-sky-100/60"
    >
      {/* Thumbnail */}
      <div className="relative">
        <img
          src={course.thumbnail}
          alt={course.title}
          className="h-44 w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />

        {/* Subtle overlay on hover */}
        <div className="absolute inset-0 bg-black/0 transition duration-300 group-hover:bg-black/10" />
      </div>

      {/* Content */}
      <div className="flex flex-col flex-grow px-4 py-5 text-left space-y-3">
        <h3 className="line-clamp-2 text-[15px] font-semibold text-slate-900 leading-snug transition-colors group-hover:text-sky-700">
          {course.title}
        </h3>

        {/* Ratings */}
        <div className="flex items-center gap-2 text-[13px]">
          <span className="font-semibold text-slate-900">{rating.toFixed(1)}</span>
          <div className="flex gap-[3px]">
            {[...Array(5)].map((_, i) => (
              <img
                key={i}
                src={i < roundedRating ? assets.star : assets.star_blank}
                alt=""
                className="w-3.5 h-3.5"
              />
            ))}
          </div>
          <span className="text-slate-500">({course.totalRatings})</span>
        </div>

        {/* Price */}
        <div className="mt-auto pt-1">
          <span className="text-[17px] font-semibold text-slate-900">
            {currency}
            {course.price.toFixed(2)}
          </span>
        </div>
      </div>
    </Link>
  );
};

export default CourseCard;
