import os
from flask import Flask, jsonify
from flask_cors import CORS
from config import Config
from models import Base, db_session
from sqlalchemy import create_engine   # 修复：原来是 create_engi

def create_app():
    # 使用绝对路径定位静态文件夹（frontend）
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # 项目根目录
    frontend_dir = os.path.join(base_dir, 'frontend')
    app = Flask(__name__, static_folder=frontend_dir, static_url_path='')
    app.config.from_object(Config)

    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # 数据库放在项目根目录的 data 文件夹下
    data_dir = os.path.join(base_dir, 'data')
    os.makedirs(data_dir, exist_ok=True)
    db_path = os.path.join(data_dir, 'shaoshan.db')
    db_uri = f'sqlite:///{db_path}'  # 注意 f-string 中的 {db_path} 用花括号括起来

    engine = create_engine(db_uri)
    db_session.registry.clear()
    db_session.configure(bind=engine)

    Base.metadata.create_all(engine)

    from routes import api_bp
    app.register_blueprint(api_bp)

    @app.route('/')
    def serve_index():
        return app.send_static_file('index.html')

    @app.route('/health')
    def health_check():
        return jsonify({'status': 'healthy', 'message': '韶山红色文化游戏服务运行中'}), 200

    @app.teardown_appcontext
    def shutdown_session(exception=None):
        db_session.remove()

    @app.errorhandler(404)
    def not_found(error):
        return jsonify({'error': '资源未找到'}), 404

    @app.errorhandler(500)
    def internal_error(error):
        return jsonify({'error': '服务器内部错误'}), 500

    with app.app_context():
        from data_loader import load_initial_data
        load_initial_data(app)

    return app

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app = create_app()
    app.run(host="0.0.0.0", port=port)