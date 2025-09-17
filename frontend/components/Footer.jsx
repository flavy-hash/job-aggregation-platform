export default function Footer() {
  return (
    <footer className="glass mt-16 mx-5 mb-5">
      <div className="container mx-auto px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="md:col-span-2">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                J
              </div>
              <h3 className="text-2xl font-bold text-white">JobAggregator</h3>
            </div>
            <p className="text-blue-100 leading-relaxed mb-6 max-w-md">
              Your gateway to thousands of job opportunities from top platforms. 
              Find your dream career with our intelligent job aggregation system.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center text-white hover:bg-opacity-30 transition-all duration-300 hover:scale-110">
                📘
              </a>
              <a href="#" className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center text-white hover:bg-opacity-30 transition-all duration-300 hover:scale-110">
                🐦
              </a>
              <a href="#" className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center text-white hover:bg-opacity-30 transition-all duration-300 hover:scale-110">
                💼
              </a>
              <a href="#" className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center text-white hover:bg-opacity-30 transition-all duration-300 hover:scale-110">
                📧
              </a>
            </div>
          </div>
          
          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold text-white mb-6 flex items-center">
              🔗 <span className="ml-2">Quick Links</span>
            </h4>
            <ul className="space-y-3">
              <li><a href="/" className="text-blue-100 hover:text-white transition-colors duration-300 flex items-center">🏠 <span className="ml-2">Home</span></a></li>
              <li><a href="/about" className="text-blue-100 hover:text-white transition-colors duration-300 flex items-center">ℹ️ <span className="ml-2">About Us</span></a></li>
              <li><a href="/contact" className="text-blue-100 hover:text-white transition-colors duration-300 flex items-center">📞 <span className="ml-2">Contact</span></a></li>
              <li><a href="/privacy" className="text-blue-100 hover:text-white transition-colors duration-300 flex items-center">🔒 <span className="ml-2">Privacy</span></a></li>
            </ul>
          </div>
          
          {/* Job Sources */}
          <div>
            <h4 className="text-lg font-semibold text-white mb-6 flex items-center">
              🌐 <span className="ml-2">Job Sources</span>
            </h4>
            <ul className="space-y-3">
              <li className="text-blue-100 flex items-center">💼 <span className="ml-2">LinkedIn</span></li>
              <li className="text-blue-100 flex items-center">🌍 <span className="ml-2">Ajira Portal</span></li>
              <li className="text-blue-100 flex items-center">🔗 <span className="ml-2">Other Platforms</span></li>
              <li className="text-blue-100 flex items-center">➕ <span className="ml-2">More Coming Soon</span></li>
            </ul>
          </div>
        </div>
        
        {/* Bottom Section */}
        <div className="border-t border-white border-opacity-20 mt-10 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-blue-100 text-sm mb-4 md:mb-0">
              &copy; 2024 JobAggregator. Made with &hearts; for job seekers everywhere.
            </p>
            <div className="flex items-center space-x-6 text-sm text-blue-100">
              <span className="flex items-center">&utrif; <span className="ml-1">Fast</span></span>
              <span className="flex items-center">&#x1F510; <span className="ml-1">Secure</span></span>
              <span className="flex items-center">&utri; <span className="ml-1">Accurate</span></span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}