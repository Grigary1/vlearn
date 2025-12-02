// import React, { useState, useEffect, useCallback, useContext } from 'react';
// import { useParams, Link } from 'react-router-dom';
// import { AppContext } from '../../context/AppContext';
// import axios from 'axios';
// import {
//   FiPlayCircle,
//   FiLock,
//   FiClock,
//   FiUser,
//   FiStar,
//   FiGlobe,
//   FiAlertCircle,
//   FiCheckCircle,
//   FiBookOpen
// } from 'react-icons/fi';

// const formatDuration = (secondsStr) => {
//   const totalSeconds = parseInt(secondsStr, 10);
//   if (isNaN(totalSeconds) || totalSeconds < 0) return "N/A";
//   const hours = Math.floor(totalSeconds / 3600);
//   const minutes = Math.floor((totalSeconds % 3600) / 60);
//   let result = '';
//   if (hours > 0) result += `${hours}h `;
//   result += `${minutes}m`;
//   return result.trim();
// };

// const CourseDetails = () => {
//   const { navigate } = useContext(AppContext);
//   const { id } = useParams();
//   const courseId = (id && id !== 'undefined') ? id : null;
//   const API = import.meta.env.VITE_API_BASE_URL;
//   const RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY;

//   const [course, setCourse] = useState(null);
//   const [lessons, setLessons] = useState([]);
//   const [isAlreadyEnrolled, setIsAlreadyEnrolled] = useState(false);

//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   const [isEnrolling, setIsEnrolling] = useState(false);
//   const [enrollMessage, setEnrollMessage] = useState(null);

//   const fetchData = useCallback(async () => {
//     if (!courseId) {
//       setError("Invalid Course ID.");
//       setLoading(false);
//       return;
//     }

//     setLoading(true);
//     setError(null);
//     const token = localStorage.getItem('accessToken');
//     if (!token) {
//       setError("Not authenticated. Please log in.");
//       setLoading(false);
//       return;
//     }

//     try {
//       const [courseRes, lessonsRes] = await Promise.all([
//         axios.get(`${API}/api/courses/${courseId}`, { headers: { Authorization: `Bearer ${token}` } }),
//         axios.get(`${API}/api/courses/${courseId}/lessons`, { headers: { Authorization: `Bearer ${token}` } })
//       ]);

//       const courseWrapper = courseRes.data;
//       if (courseWrapper && courseWrapper.projection) {
//         setCourse(courseWrapper.projection);
//         setIsAlreadyEnrolled(courseWrapper.active === true);
//       } else throw new Error("Invalid course data");

//       if (lessonsRes.data?.lessons) {
//         const sorted = lessonsRes.data.lessons.sort((a, b) => a.order - b.order);
//         setLessons(sorted);
//       }

//     } catch (err) {
//       setError(err.response?.data?.message || "Failed to fetch course data.");
//     } finally {
//       setLoading(false);
//     }
//   }, [courseId, API]);

//   useEffect(() => { fetchData(); }, [fetchData]);

//   /* 🔥 Razorpay Payment + Enrollment */
//   const handleEnroll = async () => {
//     setIsEnrolling(true);
//     setEnrollMessage(null);

//     const token = localStorage.getItem('accessToken');

//     try {
//       // 1️⃣ Create Order
//       const orderRes = await axios.post(
//         `${API}/api/enrollments/create-order`,
//         { courseId: parseInt(courseId, 10) },
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       const order = orderRes.data; // { id, amount, currency }

//       if (!order?.id) throw new Error("Failed to create order");

//       // 2️⃣ Razorpay Checkout Options
//       const options = {
//         key: RAZORPAY_KEY,
//         amount: order.amount,
//         currency: order.currency,
//         name: "V-Learn",
//         description: course.title,
//         order_id: order.id,
//         theme: { color: "#6D28D9" },

//         handler: async function (payment) {
//           // 3️⃣ Verify Payment
//           const verifyRes = await axios.post(
//             `${API}/api/enrollments/verify`,
//             {
//               courseId: parseInt(courseId, 10),
//               razorpay_order_id: payment.razorpay_order_id,
//               razorpay_payment_id: payment.razorpay_payment_id,
//               razorpay_signature: payment.razorpay_signature,
//             },
//             { headers: { Authorization: `Bearer ${token}` } }
//           );

//           if (verifyRes.data?.success) {
//             setIsAlreadyEnrolled(true);
//             setEnrollMessage({ type: "success", text: "Payment Successful & Enrollment Activated!" });
//           } else {
//             setEnrollMessage({ type: "error", text: "Payment verification failed." });
//           }
//         },

//         modal: {
//           ondismiss: () => setEnrollMessage({ type: "error", text: "Payment cancelled." })
//         }
//       };

//       const rzp = new window.Razorpay(options);
//       rzp.open();

//     } catch (err) {
//       setEnrollMessage({ type: "error", text: err.response?.data?.message || err.message });
//     } finally {
//       setIsEnrolling(false);
//     }
//   };

//   if (loading)
//     return <div className="flex justify-center items-center h-screen"><div className="animate-spin h-16 w-16 rounded-full border-t-4 border-blue-600"/></div>;

//   if (error)
//     return (
//       <div className="max-w-4xl mx-auto mt-20 p-6 bg-red-50 border border-red-200 rounded-lg text-center">
//         <FiAlertCircle className="mx-auto text-red-500 w-12 h-12 mb-4"/>
//         <h1 className="text-2xl font-bold text-red-700">Error Loading Course</h1>
//         <p className="text-gray-600 mt-2">{error}</p>
//         <button onClick={() => navigate('/course-list')} className="mt-6 px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
//           Back to Courses
//         </button>
//       </div>
//     );

//   if (!course) return null;

//   return (
//     <div className="bg-gray-50 min-h-screen pb-20">

//       {/* HERO */}
//       <div className="bg-gray-900 text-white py-10 px-6 md:px-12 lg:px-24">
//         <div className="max-w-7xl mx-auto">
//           <h1 className="text-3xl md:text-4xl font-bold mb-4">{course.title}</h1>
//           <p className="text-gray-300 text-lg mb-6">{course.description}</p>
//         </div>
//       </div>

//       <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-24 mt-8 flex flex-col md:flex-row gap-8">

//         {/* LEFT CONTENT */}
//         <div className="md:w-2/3">

//           <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-8">
//             <h2 className="text-2xl font-bold text-gray-800 mb-4">Course Content</h2>

//             <div className="border rounded-lg divide-y">
//               {lessons.map((lesson) => {
//                 const locked = !isAlreadyEnrolled && !lesson.previewAvailable;
//                 return (
//                   <div key={lesson.id} className={`flex justify-between p-4 ${locked ? 'bg-gray-50' : 'hover:bg-blue-50 cursor-pointer'}`}>
//                     <div className="flex items-center gap-4">
//                       {locked ? (
//                         <FiLock className="text-gray-400 text-xl"/>
//                       ) : (
//                         <Link to={`/player/${courseId}?lesson=${lesson.id}`}>
//                           <FiPlayCircle className="text-blue-600 text-xl"/>
//                         </Link>
//                       )}
//                       <div className={locked ? 'text-gray-600' : 'text-gray-900 font-medium'}>
//                         {lesson.title}
//                       </div>
//                     </div>
//                     <span className="text-sm text-gray-600">{formatDuration(lesson.duration)}</span>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>
//         </div>

//         {/* RIGHT SIDEBAR */}
//         <div className="md:w-1/3">
//           <div className="bg-white rounded-lg shadow-xl border p-6 sticky top-24">
//             {!isAlreadyEnrolled && (
//               <div className="mb-6">
//                 <span className="text-3xl font-bold">₹{course.price?.toFixed(2)}</span>
//               </div>
//             )}

//             {isAlreadyEnrolled ? (
//               <button
//                 onClick={() => navigate(`/player/${courseId}`)}
//                 className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-md"
//               >
//                 Go to Course
//               </button>
//             ) : (
//               <button
//                 onClick={handleEnroll}
//                 disabled={isEnrolling}
//                 className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-md disabled:opacity-60"
//               >
//                 {isEnrolling ? "Processing…" : "Enroll Now"}
//               </button>
//             )}

//             {enrollMessage && (
//               <div className={`mt-4 p-3 rounded text-sm flex items-center gap-2 ${
//                 enrollMessage.type === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
//               }`}>
//                 {enrollMessage.type === "success" ? <FiCheckCircle/> : <FiAlertCircle/>}
//                 {enrollMessage.text}
//               </div>
//             )}
//           </div>
//         </div>

//       </div>
//     </div>
//   );
// };

// export default CourseDetails;




import React, { useState, useEffect, useCallback, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AppContext } from '../../context/AppContext';
import axios from 'axios';
import {
  FiPlayCircle,
  FiLock,
  FiClock,
  FiUser,
  FiStar,
  FiGlobe,
  FiAlertCircle,
  FiCheckCircle,
  FiBookOpen
} from 'react-icons/fi';

/**
 * Helper function to format duration from seconds to a readable format.
 */
const formatDuration = (secondsStr) => {
  const totalSeconds = parseInt(secondsStr, 10);
  if (isNaN(totalSeconds) || totalSeconds < 0) return "N/A";

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  let result = '';
  if (hours > 0) result += `${hours}h `;
  result += `${minutes}m`;
  return result.trim();
};

const CourseDetails = () => {
  const { navigate } = useContext(AppContext);
  const { id } = useParams(); // Get raw ID from URL

  // 1. Safety Check: Ensure ID is valid before using it
  const courseId = (id && id !== 'undefined') ? id : null;

  const API = import.meta.env.VITE_API_BASE_URL;

  // State for data
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [isAlreadyEnrolled, setIsAlreadyEnrolled] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State for enrollment action
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [enrollMessage, setEnrollMessage] = useState(null);

  const fetchData = useCallback(async () => {
    // Stop immediately if ID is invalid
    if (!courseId) {
      setError("Invalid Course ID.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const token = localStorage.getItem('accessToken');

    if (!token) {
      setError("Not authenticated. Please log in.");
      setLoading(false);
      return;
    }

    try {
      // Run both requests in parallel
      const [courseRes, lessonsRes] = await Promise.all([
        axios.get(`${API}/api/courses/${courseId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        axios.get(`${API}/api/courses/${courseId}/lessons`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      // --- 1. Handle Course Metadata & Enrollment Status ---
      // Expected Response: { projection: { ... }, active: true/false }
      const courseWrapper = courseRes.data;

      if (courseWrapper && courseWrapper.projection) {
        setCourse(courseWrapper.projection); // Store the inner details
        setIsAlreadyEnrolled(courseWrapper.active === true);
      } else {
        throw new Error("Invalid course data structure received from server.");
      }

      // --- 2. Handle Lessons Data ---
      // Expected Response: { lessons: [...] }
      if (lessonsRes.data && lessonsRes.data.lessons) {
        // Sort by 'order'
        const sortedLessons = lessonsRes.data.lessons.sort((a, b) => a.order - b.order);
        setLessons(sortedLessons);
      }

    } catch (err) {
      console.error(err);
      const errorMsg = err.response?.data?.message || "Failed to fetch course data.";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [courseId, API]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // const handleEnroll = async () => {
  //   setIsEnrolling(true);
  //   setEnrollMessage(null);
  //   const token = localStorage.getItem("accessToken");

  //   try {
  //     /** 1️⃣ Create Razorpay Order */
  //     const orderRes = await axios.post(
  //       `${API}/api/enrollments/create-order`,
  //       { courseId: parseInt(courseId, 10) },
  //       { headers: { Authorization: `Bearer ${token}` } }
  //     );

  //     const orderData = orderRes.data; // { id, amount, currency, status, receipt }

  //     const options = {
  //       key: import.meta.env.VITE_RAZORPAY_KEY,
  //       amount: orderData.amount,
  //       currency: orderData.currency,
  //       name: "V-Learn",
  //       description: `Payment for course #${courseId}`,
  //       order_id: orderData.id,

  //       handler: async function (response) {
  //         try {
  //           const verifyRes = await axios.post(
  //             `${API}/api/enrollments/verify`,
  //             {
  //               courseId: parseInt(courseId, 10),
  //               razorpay_order_id: response.razorpay_order_id,
  //               razorpay_payment_id: response.razorpay_payment_id,
  //               razorpay_signature: response.razorpay_signature,
  //             },
  //             { headers: { Authorization: `Bearer ${token}` } }
  //           );

  //           if (verifyRes.data?.success) {
  //             setEnrollMessage({ type: "success", text: "Payment successful — enrolled!" });
  //             setIsAlreadyEnrolled(true);
  //           } else {
  //             setEnrollMessage({ type: "error", text: "Payment verification failed" });
  //           }
  //         } catch {
  //           setEnrollMessage({ type: "error", text: "Payment verification failed" });
  //         }
  //       },

  //       modal: {
  //         ondismiss: () => {
  //           setEnrollMessage({ type: "error", text: "Payment cancelled" });
  //         }
  //       },

  //       theme: { color: "#4F46E5" },

  //       payment_capture: 1,  

  //       method: {
  //         upi: true,
  //         wallet: true,
  //         card: true,
  //         netbanking: true,
  //       },

  //       upi: {
  //         flow: "collect",
  //       },
  //     };


  //     /** 4️⃣ Open Razorpay Window */
  //     const rzp = new window.Razorpay(options);
  //     rzp.open();

  //   } catch (err) {
  //     const errorMsg = err.response?.data?.message || "Failed to initiate payment";
  //     setEnrollMessage({ type: "error", text: errorMsg });
  //   } finally {
  //     setIsEnrolling(false);
  //   }
  // };

  const handleEnroll = async () => {
  setIsEnrolling(true);
  setEnrollMessage(null);
  const token = localStorage.getItem("accessToken");

  try {
    /** STEP 1 — Create Razorpay Order */
    const orderRes = await axios.post(
      `${API}/api/enrollments/create-order`,
      { courseId: parseInt(courseId, 10) },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const order = orderRes.data; // {id, amount, currency, receipt}

    /** STEP 2 — Razorpay Checkout Config */
    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY,
      amount: order.amount,
      currency: order.currency,
      name: "V-Learn",
      description: `Payment for course #${courseId}`,
      order_id: order.id,

      /** STEP 3 — Called Automatically After Successful Payment */
      handler: async (response) => {
        try {
          const verifyRes = await axios.post(
            `${API}/api/enrollments/verify`,
            {
              courseId: parseInt(courseId, 10),
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            },
            { headers: { Authorization: `Bearer ${token}` } }
          );

          if (verifyRes.data?.success) {
            setEnrollMessage({ type: "success", text: "Payment successful — enrolled!" });
            setIsAlreadyEnrolled(true);
          } else {
            setEnrollMessage({ type: "error", text: "Payment verification failed" });
          }
        } catch (err) {
          setEnrollMessage({ type: "error", text: "Payment verification failed" });
        }
      },

      modal: {
        ondismiss: () => {
          setEnrollMessage({ type: "error", text: "Payment cancelled" });
        }
      },

      theme: { color: "#4F46E5" },

      /** FOR UPI + QR + CARD + WALLET */
      method: {
        upi: true,
        wallet: true,
        card: true,
        netbanking: true,
      }
    };

    const razorpay = new window.Razorpay(options);
    razorpay.open();
  } catch (err) {
    const msg = err.response?.data?.message || "Failed to initiate payment";
    setEnrollMessage({ type: "error", text: msg });
  } finally {
    setIsEnrolling(false);
  }
};


  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto mt-20 p-6 bg-red-50 border border-red-200 rounded-lg text-center">
        <FiAlertCircle className="mx-auto text-red-500 w-12 h-12 mb-4" />
        <h1 className="text-2xl font-bold text-red-700">Error Loading Course</h1>
        <p className="text-gray-600 mt-2">{error}</p>
        <button onClick={() => navigate('/course-list')} className="mt-6 px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          Back to Courses
        </button>
      </div>
    );
  }

  if (!course) return null;

  return (
    <div className="bg-gray-50 min-h-screen pb-20">

      {/* --- HERO SECTION (Top Black Bar) --- */}
      <div className="bg-gray-900 text-white py-10 px-6 md:px-12 lg:px-24">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-8 relative">

          {/* Left Content */}
          <div className="md:w-2/3 pr-0 md:pr-8">
            {/* Breadcrumbs */}
            <div className="text-gray-400 text-sm mb-4 flex gap-2">
              <Link to="/" className="text-blue-400 hover:underline">Home</Link> /
              <Link to="/course-list" className="text-blue-400 hover:underline">Courses</Link> /
              <span className="text-white truncate max-w-xs">{course.category || 'General'}</span>
            </div>

            <h1 className="text-3xl md:text-4xl font-bold mb-4 leading-tight">
              {course.title}
            </h1>
            <p className="text-lg text-gray-300 mb-6 line-clamp-3">
              {course.description}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-sm mb-4">
              <span className="bg-yellow-200 text-yellow-800 px-2 py-1 rounded font-bold text-xs uppercase">
                Bestseller
              </span>
              <div className="flex items-center text-yellow-400 font-bold">
                <span className="mr-1">{course.avgRating ? course.avgRating.toFixed(1) : "0.0"}</span>
                <FiStar className="fill-current" />
              </div>
              <span className="text-gray-400">({course.totalRatings || 0} ratings)</span>
              <span className="text-gray-300">{course.enrolledStudents || 0} students</span>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm text-gray-300">
              <div className="flex items-center gap-2">
                <FiUser className="text-gray-400" />
                Created by <span className="text-blue-300 underline cursor-pointer">{course.instructorName}</span>
              </div>
              <div className="flex items-center gap-2">
                <FiClock />
                Last updated {course.createdAt ? new Date(course.createdAt).toLocaleDateString() : 'N/A'}
              </div>
              <div className="flex items-center gap-2">
                <FiGlobe />
                English
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* --- MAIN CONTENT AREA --- */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-24 mt-8 relative">
        <div className="flex flex-col md:flex-row gap-8">

          {/* --- LEFT COLUMN (Curriculum & Details) --- */}
          <div className="md:w-2/3">

            {/* Description Details */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Description</h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                {course.description}
              </p>
            </div>

            {/* Curriculum Section */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Course Content</h2>

              {/* Only show "Premium Content" warning if NOT enrolled AND there are locked lessons */}
              {!isAlreadyEnrolled && lessons.some(l => !l.previewAvailable) && (
                <div className="bg-blue-50 border border-blue-100 text-blue-800 px-4 py-3 rounded-md mb-4 flex items-center gap-2 text-sm">
                  <FiLock />
                  This course contains premium content. Enroll to access all lessons.
                </div>
              )}

              <div className="text-sm text-gray-600 mb-4">
                {lessons.length} lessons • Total length: {Math.round(lessons.reduce((acc, curr) => acc + (parseInt(curr.duration) || 0), 0) / 60)} mins
              </div>

              <div className="border border-gray-200 rounded-lg divide-y divide-gray-200">
                {lessons.length > 0 ? (
                  lessons.map((lesson) => {
                    // Logic: Locked if user NOT enrolled AND lesson NOT preview
                    const isLocked = !isAlreadyEnrolled && !lesson.previewAvailable;

                    return (
                      <div
                        key={lesson.id}
                        className={`flex items-center justify-between p-4 transition-colors ${isLocked ? 'bg-gray-50' : 'bg-white hover:bg-blue-50 cursor-pointer'
                          }`}
                      >
                        {/* Left Side: Icon + Title */}
                        <div className="flex items-center gap-4">
                          {isLocked ? (
                            <div className="p-2 bg-gray-200 rounded-full">
                              <FiLock className="text-gray-500" />
                            </div>
                          ) : (
                            // Unlocked: Link to player
                            <Link to={`/player/${courseId}?lesson=${lesson.id}`} className="p-2 bg-blue-100 rounded-full">
                              <FiPlayCircle className="text-blue-600" />
                            </Link>
                          )}
                          <div>
                            <div className={`font-medium ${isLocked ? 'text-gray-500' : 'text-gray-900'}`}>
                              {lesson.title}
                            </div>
                            <div className="text-xs text-gray-500">
                              Lesson {lesson.order}
                            </div>
                          </div>
                        </div>

                        {/* Right Side: Duration + Preview Label */}
                        <div className="text-right">
                          <span className="block text-sm text-gray-600">
                            {formatDuration(lesson.duration)}
                          </span>
                          {!isLocked && !isAlreadyEnrolled && (
                            <span className="text-xs text-green-600 font-semibold">Free Preview</span>
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="p-6 text-center text-gray-500">No lessons available yet.</div>
                )}
              </div>
            </div>
          </div>

          {/* --- RIGHT COLUMN (Floating Card) --- */}
          {/* Using negative margin-top to pull it up into the Hero section */}
          <div className="md:w-1/3 md:-mt-48 relative z-10">
            <div className="bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden sticky top-24">

              {/* Thumbnail Image */}
              <div className="relative aspect-video bg-gray-200">
                {course.thumbnailUrl ? (
                  <img
                    src={course.thumbnailUrl}
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400">No Preview</div>
                )}
                {/* Play Button Overlay (Show if video exists) */}
                {course.videoUrl && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30 hover:bg-opacity-20 transition-all cursor-pointer">
                    <FiPlayCircle className="w-16 h-16 text-white opacity-90" />
                  </div>
                )}
              </div>

              {/* Card Content */}
              <div className="p-6">

                {/* Price (Hidden if enrolled) */}
                {!isAlreadyEnrolled && (
                  <div className="mb-6">
                    <span className="text-3xl font-bold text-gray-900">
                      ₹{course.price ? course.price.toFixed(2) : "0.00"}
                    </span>
                  </div>
                )}

                {/* --- ACTION BUTTON LOGIC --- */}
                {isAlreadyEnrolled ? (
                  // 1. If Active (Enrolled) -> Go To Course
                  <button
                    onClick={() => navigate(`/player/${courseId}`)}
                    className="w-full py-3 px-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-md shadow transition-colors flex justify-center items-center gap-2"
                  >
                    <FiBookOpen className="w-5 h-5" />
                    Go to Course
                  </button>
                ) : (
                  // 2. If Not Active -> Enroll Now
                  <button
                    onClick={handleEnroll}
                    disabled={isEnrolling}
                    className="w-full py-3 px-4 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-md shadow transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                  >
                    {isEnrolling ? 'Processing...' : 'Enroll Now'}
                  </button>
                )}

                {/* Feedback Message */}
                {enrollMessage && (
                  <div className={`mt-3 p-3 rounded text-sm flex items-center gap-2 ${enrollMessage.type === 'success'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                    }`}>
                    {enrollMessage.type === 'success' ? <FiCheckCircle /> : <FiAlertCircle />}
                    {enrollMessage.text}
                  </div>
                )}

                <p className="text-xs text-center text-gray-500 mt-4">
                  {isAlreadyEnrolled ? 'Pick up where you left off.' : '30-Day Money-Back Guarantee'}
                </p>

                {/* Course Includes */}
                <div className="mt-6 space-y-3">
                  <h4 className="font-bold text-gray-800 text-sm">This course includes:</h4>
                  <ul className="text-sm text-gray-600 space-y-2">
                    <li className="flex items-center gap-2"><FiPlayCircle className="w-4" /> {lessons.length} video lessons</li>
                    <li className="flex items-center gap-2"><FiClock className="w-4" /> Full lifetime access</li>
                    <li className="flex items-center gap-2"><FiGlobe className="w-4" /> Access on mobile and TV</li>
                    <li className="flex items-center gap-2"><FiStar className="w-4" /> Certificate of completion</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default CourseDetails;


