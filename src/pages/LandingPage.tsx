import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Logo from '../components/Logo'

const LandingPage = () => {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    setIsVisible(true)

    // Smooth scroll for anchor links
    const handleAnchorClick = (e: Event) => {
      const target = e.target as HTMLElement
      const anchor = target.closest('a[href^="#"]')
      if (anchor) {
        const href = anchor.getAttribute('href')
        if (href && href !== '#') {
          e.preventDefault()
          const element = document.querySelector(href)
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
        }
      }
    }

    document.addEventListener('click', handleAnchorClick)
    return () => document.removeEventListener('click', handleAnchorClick)
  }, [])

  return (
    <div className="min-h-screen bg-white">
      {/* Header Bar */}
      <header className="fixed top-0 left-0 right-0 z-50 glass-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <Logo size="md" />
            <nav className="hidden md:flex items-center space-x-8">
              <a href="#home" className="text-gray-700 hover:text-b2b-blue transition-all duration-300 font-medium hover:scale-105">Home</a>
              <a href="#about" className="text-gray-700 hover:text-b2b-orange transition-all duration-300 font-medium hover:scale-105">About Program</a>
              <a href="#pricing" className="text-gray-700 hover:text-b2b-magenta transition-all duration-300 font-medium hover:scale-105">Pricing</a>
              <a href="#contact" className="text-gray-700 hover:text-b2b-green transition-all duration-300 font-medium hover:scale-105">Contact</a>
              <Link
                to="/login"
                className="btn btn-primary"
              >
                Login ▸
              </Link>
            </nav>
            <div className="md:hidden">
              <Link
                to="/login"
                className="btn btn-primary text-sm"
              >
                Login
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="home" className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden">
        <div className="absolute inset-0 gradient-vibrant animate-gradient"></div>
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }}
        ></div>

        <div className={`relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight animate-fade-in">
            Track Your Fitness.<br />
            Build Your Best Self.
          </h1>
          <p className="text-xl md:text-2xl mb-10 text-white/90 leading-relaxed">
            Achieve sustained fat loss, improve strength,<br />
            and stay accountable with daily logging, expert guidance,<br />
            and progress analytics — all in one place.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              to="/login"
              className="bg-white text-primary-600 px-8 py-4 rounded-full font-bold text-lg hover:shadow-2xl hover:scale-110 transition-all duration-300 transform hover:-translate-y-1"
            >
              Login to Start
            </Link>
            <a
              href="#contact"
              className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-white hover:text-primary-600 transition-all duration-300 transform hover:scale-110 hover:-translate-y-1"
            >
              Contact Coach / Enroll
            </a>
          </div>
        </div>

        {/* Metrics Overlay */}
        <div className="absolute bottom-10 left-0 right-0 z-10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap justify-center gap-4">
              {['📊 Daily Logs', '💪 Strength Gains', '📉 Fat Loss', '🔥 Streaks'].map((metric, index) => (
                <div
                  key={index}
                  className="bg-white/20 backdrop-blur-md px-6 py-3 rounded-full text-white font-semibold border border-white/30 hover:bg-white/30 hover:scale-110 transition-all duration-300 transform"
                >
                  {metric}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Feature Strip */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: '📊', title: 'Daily Tracking', desc: 'Log your meals, workouts & energy levels every day.' },
              { icon: '👨‍⚕️', title: 'Expert Guidance', desc: 'Diet + fitness plans reviewed weekly by experts.' },
              { icon: '🔥', title: 'Progress Insights', desc: 'Track fat-loss trend, mood, discipline streaks & more.' },
            ].map((feature, index) => (
              <div
                key={index}
                className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 hover:scale-105 group"
              >
                <div className="text-5xl mb-4 transform group-hover:scale-125 transition-transform duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-2xl font-bold mb-3 text-gray-800 group-hover:text-primary-600 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="about" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-16 text-gray-800">How It Works</h2>
          <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-4">
            {[
              { step: '1', icon: '🎯', title: 'Enroll', desc: 'Join the program and get started' },
              { step: '2', icon: '📝', title: 'Daily Logging', desc: 'Track your progress every day' },
              { step: '3', icon: '👨‍⚕️', title: 'Weekly Review', desc: 'Get expert feedback' },
              { step: '4', icon: '📈', title: 'Transformation Tracking', desc: 'Watch your progress' },
            ].map((item, index) => (
              <div key={index} className="flex flex-col md:flex-row items-center">
                <div className="relative group">
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-primary-600 to-purple-600 text-white w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-lg group-hover:scale-125 transition-transform duration-300">
                    {item.step}
                  </div>
                  <div className="bg-white p-8 rounded-2xl shadow-lg w-64 text-center hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border-2 border-transparent hover:border-primary-600">
                    <div className="text-5xl mb-4 transform group-hover:scale-125 transition-transform duration-300">
                      {item.icon}
                    </div>
                    <h3 className="text-xl font-bold mb-2 text-gray-800">{item.title}</h3>
                    <p className="text-gray-600 text-sm">{item.desc}</p>
                  </div>
                </div>
                {index < 3 && (
                  <div className="hidden md:block text-4xl text-primary-600 mx-2 animate-pulse">
                    →
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* User Success Section */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-purple-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 animate-fade-in">
            Our members stay consistent 3x longer 🚀
          </h2>
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="text-4xl">★★★★★</div>
            <span className="text-2xl font-bold">4.9/5</span>
          </div>
          <p className="text-xl text-white/90">average satisfaction</p>
        </div>
      </section>

      {/* CTA Strip */}
      <section className="py-20 bg-gray-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-10">
            Ready to start your transformation?
          </h2>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Link
              to="/login"
              className="bg-gradient-to-r from-primary-600 to-purple-600 text-white px-10 py-4 rounded-full font-bold text-lg hover:shadow-2xl hover:scale-110 transition-all duration-300 transform hover:-translate-y-1"
            >
              Start Now → Login
            </Link>
            <a
              href="#contact"
              className="bg-transparent border-2 border-white text-white px-10 py-4 rounded-full font-bold text-lg hover:bg-white hover:text-gray-900 transition-all duration-300 transform hover:scale-110 hover:-translate-y-1"
            >
              Need Help? Contact CRM
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-gray-800 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="mb-4 md:mb-0">© 2025 Born2Build</p>
            <div className="flex flex-wrap justify-center gap-6">
              <a href="#privacy" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#terms" className="hover:text-white transition-colors">Terms</a>
              <a href="#contact" className="hover:text-white transition-colors">Contact Support</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
