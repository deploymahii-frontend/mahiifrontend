import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { shopAPI, productAPI, subscriptionAPI, attendanceAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { FaStar, FaMapMarkerAlt, FaClock, FaPhone, FaRupeeSign, FaCalendarAlt, FaQrcode } from 'react-icons/fa';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { loadRazorpayScript } from '../../utils/razorpay';

const MessPage = () => {
  const { id } = useParams();
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [activeSubscription, setActiveSubscription] = useState(null);
  const [todayAttendance, setTodayAttendance] = useState({ breakfast: null, lunch: null, dinner: null });
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchShopData();
  }, [id]);

  useEffect(() => {
    if (user?.role === 'customer') {
      fetchActiveSubscription();
    } else {
      setActiveSubscription(null);
      setTodayAttendance({ breakfast: null, lunch: null, dinner: null });
    }
  }, [user, id]);

  const fetchShopData = async () => {
    setLoading(true);
    try {
      const [shopRes, productsRes, plansRes] = await Promise.all([
        shopAPI.getShopById(id),
        productAPI.getProductsByShop(id),
        subscriptionAPI.getPlans(id),
      ]);
      setShop(shopRes.data.shop);
      setProducts(productsRes.data.products);
      setPlans(plansRes.data.plans);
    } catch (error) {
      console.error('Error fetching shop data:', error);
      toast.error('Failed to load shop data');
    } finally {
      setLoading(false);
    }
  };

  const fetchActiveSubscription = async () => {
    try {
      const response = await subscriptionAPI.getMySubscriptions();
      const active = response.data.subscriptions?.find((sub) => sub.isActive && sub.shopId?._id === id);
      setActiveSubscription(active || null);
      if (active) {
        fetchTodayAttendance(active._id);
      }
    } catch (error) {
      console.error('Error fetching subscription status:', error);
    }
  };

  const fetchTodayAttendance = async (subscriptionId) => {
    setAttendanceLoading(true);
    try {
      const response = await attendanceAPI.getMyAttendance(subscriptionId);
      const attendanceData = response.data.attendance || [];
      const today = new Date().toISOString().split('T')[0];
      const todayStatus = {
        breakfast: null,
        lunch: null,
        dinner: null,
      };

      attendanceData.forEach((record) => {
        const recordDate = new Date(record.date).toISOString().split('T')[0];
        if (recordDate === today) {
          todayStatus[record.mealType] = record;
        }
      });

      setTodayAttendance(todayStatus);
    } catch (error) {
      console.error('Error fetching attendance status:', error);
    } finally {
      setAttendanceLoading(false);
    }
  };

  const handleSubscribe = async (plan) => {
    if (!user) {
      toast.error('Please login to subscribe');
      navigate('/login/customer');
      return;
    }

    try {
      const response = await subscriptionAPI.createSubscription({
        shopId: id,
        planType: plan.type,
        planName: plan.name,
        price: plan.price,
        mealsPerDay: plan.mealsPerDay,
        totalMeals: plan.totalMeals,
        startDate: new Date(),
      });
      
      // Redirect to payment
      const options = {
        key: response.data.razorpayKey,
        order_id: response.data.razorpayOrderId,
        handler: async (payment) => {
          await subscriptionAPI.activateSubscription(response.data.subscription.id, {
            paymentId: payment.razorpay_payment_id,
            razorpayOrderId: payment.razorpay_order_id,
            signature: payment.razorpay_signature,
          });
          toast.success('Subscription activated!');
          navigate('/my-subscriptions');
        },
        prefill: {
          name: user.name,
          email: user.email,
          contact: user.phone,
        },
        theme: { color: '#f97316' },
      };

      await loadRazorpayScript();
      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      toast.error('Subscription failed');
    }
  };

  const defaultWeeklyMenu = [
    { day: 'Monday', breakfast: 'Poha', lunch: 'Dal Roti', dinner: 'Sabzi Roti' },
    { day: 'Tuesday', breakfast: 'Upma', lunch: 'Chole Bhature', dinner: 'Paneer Rice' },
    { day: 'Wednesday', breakfast: 'Idli Sambhar', lunch: 'Rajma Chawal', dinner: 'Mix Veg Roti' },
    { day: 'Thursday', breakfast: 'Dosa', lunch: 'Kadhi Chawal', dinner: 'Dal Makhani' },
    { day: 'Friday', breakfast: 'Paratha', lunch: 'Biryani', dinner: 'Sabzi Roti' },
    { day: 'Saturday', breakfast: 'Puri Sabzi', lunch: 'Thali', dinner: 'Special Dinner' },
    { day: 'Sunday', breakfast: 'Chilla', lunch: 'Festival Meal', dinner: 'Light Dinner' },
  ];

  const weeklyMenu = shop?.weeklyMenu?.length ? shop.weeklyMenu : defaultWeeklyMenu;
  const shopUrl = shop ? `${window.location.origin}/shop/${shop.category || 'mess'}/${shop._id}` : '';
  const qrValue = shop?.qrCodeData?.trim() || shopUrl;
  const qrImage = qrValue ? `https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=${encodeURIComponent(qrValue)}` : '';

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!shop) {
    return <div className="text-center py-20">Shop not found</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="relative overflow-hidden">
        <img
          src={shop.coverImage || 'https://via.placeholder.com/1200x500'}
          alt={shop.name}
          className="h-80 w-full object-cover brightness-[0.55]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/10 to-black/30" />
        <div className="absolute inset-0 flex items-end">
          <div className="container-custom mx-auto mb-8 rounded-[2rem] border border-white/10 bg-white/10 p-6 backdrop-blur-xl text-white shadow-2xl sm:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-sm uppercase tracking-[0.3em] text-orange-300">{shop.category || 'Mess'} Experience</p>
                <h1 className="mt-2 text-4xl font-bold sm:text-5xl">{shop.name}</h1>
                <p className="mt-4 max-w-xl text-sm text-gray-100 sm:text-base">{shop.description || 'Fresh meals, friendly pricing and a cozy place for students to enjoy daily attendance, food and offers.'}</p>
                <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  <div className="rounded-3xl bg-white/10 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-gray-300">Rating</p>
                    <p className="mt-2 text-xl font-semibold">{shop.rating || 'New'} ★</p>
                  </div>
                  <div className="rounded-3xl bg-white/10 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-gray-300">Reviews</p>
                    <p className="mt-2 text-xl font-semibold">{shop.reviewCount || 0}</p>
                  </div>
                  <div className="rounded-3xl bg-white/10 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-gray-300">Location</p>
                    <p className="mt-2 text-xl font-semibold">{shop.location?.area || 'Nearby'}</p>
                  </div>
                  <div className="rounded-3xl bg-white/10 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-gray-300">Open</p>
                    <p className="mt-2 text-xl font-semibold">{shop.timings?.open || '--'} - {shop.timings?.close || '--'}</p>
                  </div>
                </div>
              </div>
              <div className="grid gap-4 sm:max-w-sm">
                <div className="rounded-3xl bg-black/70 p-5 shadow-xl">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-gray-300">Shop Link</p>
                      <p className="mt-2 text-sm text-gray-100 break-all">{shopUrl}</p>
                    </div>
                    <div className="rounded-3xl bg-orange-500 p-3 text-white">
                      <FaQrcode size={22} />
                    </div>
                  </div>
                </div>
                <div className="rounded-3xl bg-black/70 p-5 shadow-xl">
                  <p className="text-xs uppercase tracking-[0.2em] text-gray-300">Scan for menu</p>
                  {qrImage && (
                    <img src={qrImage} alt="Shop QR Code" className="mt-4 h-56 w-56 rounded-3xl border border-white/10 object-cover" />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-custom py-10">
        <div className="grid grid-cols-1 xl:grid-cols-[2.1fr_0.9fr] gap-8">
          <div className="space-y-8">
            <section className="rounded-3xl bg-white p-6 shadow-sm border border-gray-100">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Weekly Menu</h2>
                  <p className="mt-2 text-sm text-gray-600">A friendly view of your shop’s menu for the week.</p>
                </div>
                <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-4 py-2 text-sm text-orange-700">
                  <FaCalendarAlt /> Updated daily
                </div>
              </div>
              <div className="mt-6 overflow-hidden rounded-3xl border border-gray-100">
                <div className="grid grid-cols-1 sm:grid-cols-4 bg-gray-50 text-sm uppercase tracking-[0.18em] text-gray-500">
                  <div className="p-4">Day</div>
                  <div className="p-4">Breakfast</div>
                  <div className="p-4">Lunch</div>
                  <div className="p-4">Dinner</div>
                </div>
                <div className="divide-y divide-gray-100">
                  {weeklyMenu.map((item) => (
                    <div key={item.day} className="grid grid-cols-1 sm:grid-cols-4 gap-4 p-4 sm:p-5 items-center">
                      <div className="font-semibold text-gray-900">{item.day}</div>
                      <div className="text-sm text-gray-700">{item.breakfast || '—'}</div>
                      <div className="text-sm text-gray-700">{item.lunch || '—'}</div>
                      <div className="text-sm text-gray-700">{item.dinner || '—'}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-100">
                <h3 className="text-xl font-semibold">Offers</h3>
                <p className="mt-2 text-sm text-gray-500">Current promotions that make this mess student-friendly.</p>
                <div className="mt-5 space-y-3">
                  {(shop.offers && shop.offers.length > 0 ? shop.offers : [
                    { title: 'Flat 45% off', description: 'Flat 45% off on total bill' },
                    { title: 'Pre-book offer', description: 'Pre-book offer — limited slots' },
                  ]).map((offer, idx) => (
                    <div key={idx} className="rounded-3xl bg-gray-50 p-4">
                      <h4 className="font-semibold text-gray-900">{offer.title}</h4>
                      <p className="mt-1 text-sm text-gray-600">{offer.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-100">
                <h3 className="text-xl font-semibold">Popular dishes</h3>
                <div className="mt-5 flex flex-wrap gap-3">
                  {(shop.popularDishes || ['Chicken Maggi', 'Paneer Butter Masala', 'Veg Thali']).map((dish, idx) => (
                    <span key={idx} className="rounded-full border border-gray-200 bg-gray-50 px-4 py-2 text-sm text-gray-700">{dish}</span>
                  ))}
                </div>
                <div className="mt-6 rounded-3xl bg-gray-50 p-4">
                  <p className="text-sm font-semibold text-gray-900">Cuisines</p>
                  <p className="mt-2 text-sm text-gray-600">{shop.cuisines?.join(', ') || 'North Indian, South Indian'}</p>
                </div>
              </div>
            </section>
          </div>

          <aside className="space-y-6">
            <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-100">
              <h3 className="text-xl font-semibold">Mess Information</h3>
              <div className="mt-4 space-y-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <FaMapMarkerAlt className="text-orange-500" />
                  <span>{shop.location?.address || `${shop.location?.area}, ${shop.location?.city}`}</span>
                </div>
                <div className="flex items-center gap-2">
                  <FaClock className="text-orange-500" />
                  <span>{shop.timings?.open || '--'} - {shop.timings?.close || '--'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <FaPhone className="text-orange-500" />
                  <span>{shop.contactNumber || 'Not set'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <FaRupeeSign className="text-orange-500" />
                  <span>Cost for two: ₹{shop.costForTwo || 0}</span>
                </div>
              </div>
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold">Attendance</h3>
                  <p className="text-sm text-gray-500">Track your meal check-ins.</p>
                </div>
                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold uppercase text-green-700">Smart</span>
              </div>
              <div className="mt-5 space-y-3">
                {user?.role === 'customer' ? (
                  activeSubscription ? (
                    <div className="space-y-3">
                      <p className="text-sm text-gray-500">Plan: <span className="font-semibold text-gray-900">{activeSubscription.planName}</span></p>
                      <p className="text-sm text-gray-500">Meals left: <span className="font-semibold text-gray-900">{activeSubscription.mealsRemaining}</span></p>
                      <div className="grid gap-2">
                        {['breakfast', 'lunch', 'dinner'].map((meal) => (
                          <div key={meal} className="flex items-center justify-between rounded-3xl border border-gray-100 bg-gray-50 px-4 py-3 text-sm">
                            <span className="capitalize">{meal}</span>
                            <span className={todayAttendance[meal]?.status === 'present' ? 'text-green-600' : 'text-gray-500'}>
                              {todayAttendance[meal]?.status === 'present' ? 'Marked' : 'Pending'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No active subscription yet. Subscribe to start attendance tracking and meal delivery.</p>
                  )
                ) : (
                  <p className="text-sm text-gray-500">Login as a student to see your attendance status and subscription details.</p>
                )}
              </div>
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold">Scan & Share</h3>
                  <p className="text-sm text-gray-500">Open this shop directly from any device.</p>
                </div>
                <FaQrcode className="text-orange-500" />
              </div>
              <div className="mt-5 rounded-3xl bg-gray-50 p-4 text-center">
                {qrImage ? (
                  <img src={qrImage} alt="Shop QR Code" className="mx-auto h-56 w-56 rounded-3xl object-cover" />
                ) : (
                  <p className="text-sm text-gray-500">QR code unavailable</p>
                )}
              </div>
              <p className="mt-4 text-xs text-gray-500">Scan this QR to jump directly to the mess page or copy the link above.</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default MessPage;