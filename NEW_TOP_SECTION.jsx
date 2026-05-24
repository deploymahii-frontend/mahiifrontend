{/* TOP SECTION */}
<div className="bg-gradient-to-b from-[#FFF7ED] via-[#FFF1E6] to-white dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 pb-10 rounded-b-[40px] shadow-sm overflow-hidden">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">

    {/* LOCATION BAR */}
    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setShowLocationModal(true)}
          className="flex items-center gap-2 bg-white/90 dark:bg-slate-800 backdrop-blur-xl px-4 py-2 rounded-full shadow-md border border-orange-100 dark:border-slate-700 hover:shadow-lg transition"
        >
          <FiMapPin className="text-[#FF8A00]" size={18} />
          <span className="font-semibold text-gray-800 dark:text-white">
            {selectedLocation}
          </span>
          <FiChevronDown size={14} className="text-gray-500 dark:text-slate-400" />
        </button>

        <div className="bg-gradient-to-r from-[#FF8A00] to-[#FF6A00] text-white px-4 py-1.5 rounded-full text-xs font-bold shadow-md">
          GOLD ₹1
        </div>
      </div>

      <button className="w-11 h-11 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shadow-md border border-orange-100 dark:border-slate-700 hover:scale-105 transition">
        <img
          src="https://cdn-icons-png.flaticon.com/512/263/263142.png"
          alt="profile"
          className="w-5 h-5"
        />
      </button>
    </div>

    {/* HERO SECTION */}
    <div className="grid lg:grid-cols-2 gap-10 items-center">

      {/* LEFT CONTENT */}
      <div className="text-center lg:text-left">

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-4xl md:text-5xl lg:text-6xl font-black leading-tight text-[#1E1E1E] dark:text-white"
        >
          Discover & Enjoy <br className="hidden md:block" />

          <span className="bg-gradient-to-r from-[#FF8A00] to-[#FF6A00] bg-clip-text text-transparent">
            Delicious Food
          </span>

          <br className="hidden md:block" />
          Near You
        </motion.h1>

        <p className="text-gray-600 dark:text-slate-300 mt-6 text-base md:text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed">
          Affordable mess, hotels & cafes curated specially for students.
          Explore nearby food places with smart search and trending dishes.
        </p>

        {/* SEARCH + SOCIAL */}
        <div className="mt-10 flex flex-col md:flex-row items-center gap-6">

          {/* ACTIVE SEARCH BAR */}
          <div
            className="relative w-full md:w-[550px]"
            ref={searchInputRef}
          >
            <div className="flex bg-white dark:bg-slate-800 rounded-full shadow-xl border border-[#FFE6CC] dark:border-slate-700 overflow-hidden hover:shadow-2xl transition-all duration-300">

              <div className="px-4 flex items-center text-[#6B7280] dark:text-slate-400">
                <FiSearch size={18} />
              </div>

              <input
                type="text"
                placeholder="Search mess, hotel, cafe, dish..."
                value={searchQuery}
                onChange={handleSearchChange}
                onKeyPress={handleKeyPress}
                onFocus={() => setShowSuggestions(true)}
                className="flex-1 py-4 text-sm outline-none bg-transparent dark:text-white dark:placeholder-slate-500"
                autoComplete="off"
              />

              {searchQuery && (
                <button
                  onClick={clearSearch}
                  className="px-3 flex items-center text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300"
                >
                  <FiX size={18} />
                </button>
              )}

              <button
                onClick={handleSearch}
                className="bg-gradient-to-r from-[#FF8A00] to-[#FF6A00] px-8 text-white font-semibold transition hover:opacity-90"
              >
                Search
              </button>
            </div>

            {/* SEARCH DROPDOWN */}
            <AnimatePresence>
              {showSuggestions &&
                (searchQuery.length > 0 ||
                  recentSearches.length > 0) && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-gray-100 dark:border-slate-700 z-50 max-h-96 overflow-y-auto"
                  >

                    {/* Loading */}
                    {searching && (
                      <div className="p-4 text-center text-gray-500 dark:text-slate-400">
                        <div className="inline-block w-5 h-5 border-2 border-[#FF8A00] border-t-transparent rounded-full animate-spin"></div>
                        <span className="ml-2 text-sm">
                          Searching...
                        </span>
                      </div>
                    )}

                    {/* Search Results */}
                    {!searching && searchResults.length > 0 && (
                      <div>
                        <div className="px-4 py-2 bg-gray-50 dark:bg-slate-700 text-xs font-semibold text-gray-500 dark:text-slate-300 uppercase tracking-wider">
                          Search Results
                        </div>

                        {searchResults.map((shop) => (
                          <button
                            key={shop._id}
                            onClick={() =>
                              handleSuggestionClick(shop.name)
                            }
                            className="w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-slate-700 transition flex items-center gap-3 border-b border-gray-100 dark:border-slate-700 last:border-0"
                          >
                            <img
                              src={
                                shop.coverImage ||
                                "https://placehold.co/40x40/e2e8f0/64748b"
                              }
                              alt={shop.name}
                              className="w-10 h-10 rounded-lg object-cover"
                            />

                            <div className="flex-1">
                              <p className="font-medium text-gray-800 dark:text-white">
                                {shop.name}
                              </p>

                              <p className="text-xs text-gray-500 dark:text-slate-400">
                                {shop.location?.area},{" "}
                                {shop.location?.city}
                              </p>
                            </div>

                            <div className="flex items-center gap-1 text-sm text-yellow-500">
                              <span>⭐</span>
                              <span>
                                {shop.rating?.toFixed(1) || "New"}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Recent Searches */}
                    {!searching &&
                      searchQuery.length === 0 &&
                      recentSearches.length > 0 && (
                        <div>
                          <div className="px-4 py-2 bg-gray-50 dark:bg-slate-700 text-xs font-semibold text-gray-500 dark:text-slate-300 uppercase tracking-wider flex justify-between items-center">
                            <span>Recent Searches</span>

                            <button
                              onClick={() => {
                                setRecentSearches([]);
                                localStorage.removeItem(
                                  "recentSearches"
                                );
                              }}
                              className="text-xs text-red-500 hover:underline"
                            >
                              Clear All
                            </button>
                          </div>

                          {recentSearches.map((term, idx) => (
                            <button
                              key={idx}
                              onClick={() =>
                                handleSuggestionClick(term)
                              }
                              className="w-full px-4 py-2 text-left hover:bg-gray-50 dark:hover:bg-slate-700 transition flex items-center gap-3"
                            >
                              <FiClock
                                size={14}
                                className="text-gray-400 dark:text-slate-500"
                              />

                              <span className="text-gray-700 dark:text-slate-300">
                                {term}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                    {/* Trending */}
                    {!searching &&
                      searchQuery.length === 0 &&
                      recentSearches.length === 0 && (
                        <div>
                          <div className="px-4 py-2 bg-gray-50 dark:bg-slate-700 text-xs font-semibold text-gray-500 dark:text-slate-300 uppercase tracking-wider flex items-center gap-2">
                            <FiTrendingUp size={12} />
                            <span>Trending Now</span>
                          </div>

                          {trendingSearches.map((term, idx) => (
                            <button
                              key={idx}
                              onClick={() =>
                                handleSuggestionClick(term)
                              }
                              className="w-full px-4 py-2 text-left hover:bg-gray-50 dark:hover:bg-slate-700 transition flex items-center gap-3"
                            >
                              <span className="text-[#FF8A00]">
                                🔥
                              </span>

                              <span className="text-gray-700 dark:text-slate-300">
                                {term}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                    {/* No Results */}
                    {!searching &&
                      searchQuery.length > 1 &&
                      searchResults.length === 0 && (
                        <div className="p-6 text-center">
                          <p className="text-gray-500 dark:text-slate-400">
                            No results found for "{searchQuery}"
                          </p>

                          <p className="text-sm text-gray-400 dark:text-slate-500 mt-1">
                            Try searching for something else
                          </p>
                        </div>
                      )}
                  </motion.div>
                )}
            </AnimatePresence>
          </div>

          {/* SOCIAL ICONS */}
          <div className="flex gap-4">
            {[
              {
                icon: <FaInstagram size={18} />,
                link:
                  "https://www.instagram.com/mahii.yourfriend?igsh=ajJoMHd4ZndkNHJy",
              },
              {
                icon: <FaLinkedinIn size={18} />,
                link:
                  "https://www.linkedin.com/company/mahii-pvt-ltd/?viewAsMember=true",
              },
              {
                icon: <FaYoutube size={18} />,
                link:
                  "https://youtube.com/@mahii.yourfriend?si=naX8SsXZMyXVkkwv",
              },
              {
                icon: <FaWhatsapp size={18} />,
                link:
                  "https://whatsapp.com/channel/0029VbCkUixEgGfTHNV9Sm3z",
              },
            ].map((item, index) => (
              <a
                key={index}
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 rounded-full bg-white dark:bg-slate-800 shadow-md border border-[#FFE6CC] dark:border-slate-700 flex items-center justify-center text-[#6B7280] dark:text-slate-400 hover:bg-gradient-to-r hover:from-[#FF8A00] hover:to-[#FF6A00] hover:text-white hover:scale-110 transition-all duration-300"
              >
                {item.icon}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT SLIDER */}
      <div className="relative">
        <div className="relative bg-gradient-to-r from-[#FF8A00] to-[#FF6A00] rounded-[32px] overflow-hidden shadow-2xl min-h-[400px]">

          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.6 }}
              className="flex flex-col justify-between h-full p-8"
            >

              <div>
                <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-1 rounded-full text-sm text-white font-medium">
                  🍽 Trending Food
                </div>

                <h2 className="text-3xl md:text-4xl font-black text-white mt-5 leading-tight">
                  {slides[currentSlide].title}
                </h2>

                <p className="mt-4 text-white/90 text-sm md:text-base leading-relaxed">
                  {slides[currentSlide].desc}
                </p>

                <button
                  onClick={() => navigate("/explore")}
                  className="mt-6 bg-white text-[#FF8A00] px-6 py-3 rounded-full font-bold shadow-lg hover:scale-105 transition"
                >
                  {slides[currentSlide].cta}
                </button>
              </div>

              <div className="mt-8 flex justify-center">
                <img
                  src={slides[currentSlide].image}
                  alt="slide"
                  className="w-64 md:w-72 object-cover rounded-3xl shadow-2xl border border-white/20"
                />
              </div>
            </motion.div>
          </AnimatePresence>

          {/* SLIDER DOTS */}
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-3">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`transition-all duration-300 rounded-full ${
                  currentSlide === index
                    ? "w-8 h-3 bg-white"
                    : "w-3 h-3 bg-white/50"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
