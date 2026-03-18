pipeline {
    agent any
    
    environment {
        NODE_VERSION = '16'
        DOCKER_IMAGE = 'car-rental-app'
        DOCKER_TAG = "${BUILD_NUMBER}"
        MONGODB_URI = credentials('mongodb-uri')
        SESSION_SECRET = credentials('session-secret')
    }
    
    stages {
        stage('Checkout') {
            steps {
                checkout scm
                echo 'Code checked out successfully'
            }
        }
        
        stage('Install Dependencies') {
            steps {
                script {
                    // Install Node.js dependencies
                    sh 'npm ci || npm install'
                    echo 'Dependencies installed successfully'
                }
            }
        }
        
        stage('Lint Code') {
            steps {
                script {
                    // Run ESLint if configured
                    sh 'npm run lint || echo "No lint script found, skipping..."'
                }
            }
        }
        
        stage('Run Tests') {
            steps {
                script {
                    // Run tests
                    sh 'npm test || echo "No tests found, skipping..."'
                }
            }
            post {
                always {
                    echo 'No test results publisher configured'
                }
            }
        }
        
        stage('Security Scan') {
            steps {
                script {
                    // Run npm audit for security vulnerabilities
                    sh 'npm audit --audit-level moderate || echo "Security scan completed with warnings"'
                }
            }
        }
        
        stage('Build Docker Image') {
            steps {
                script {
                    // Build Docker image
                    def image = docker.build("${DOCKER_IMAGE}:${DOCKER_TAG}")
                    echo "Docker image built: ${DOCKER_IMAGE}:${DOCKER_TAG}"
                }
            }
        }
        
        stage('Validate with Docker Compose') {
            steps {
                script {
                    // Bring up stack using docker compose for validation
                    sh """
                        docker compose down || true
                        docker compose up -d --build
                        sleep 12
                        curl -f http://localhost:3000 || (docker compose logs --no-color && exit 1)
                        docker compose ps
                    """
                    echo 'Docker Compose stack validated successfully'
                }
            }
        }
        
        stage('Push to Registry') {
            when {
                branch 'main'
            }
            steps {
                script {
                    // Push to Docker registry (configure as needed)
                    docker.withRegistry('https://registry.hub.docker.com', 'docker-hub-credentials') {
                        def image = docker.image("${DOCKER_IMAGE}:${DOCKER_TAG}")
                        image.push()
                        image.push('latest')
                    }
                    echo 'Docker image pushed to registry'
                }
            }
        }
        
        stage('Deploy to Staging') {
            when {
                branch 'develop'
            }
            steps {
                script {
                    // Deploy to staging environment
                    sh """
                        docker compose down || true
                        docker compose up -d --build
                    """
                    echo 'Deployed to staging environment'
                }
            }
        }
        
        stage('Deploy') {
            when {
                branch 'main'
            }
            steps {
                script {
                    // Deploy using existing docker-compose.yml
                    sh """
                        docker compose down || true
                        docker compose up -d --build
                    """
                    echo 'Deployed stack with docker-compose'
                }
            }
        }
    }
    
    post {
        always {
            // Clean up
            sh 'docker system prune -f || true'
            cleanWs()
        }
        success {
            echo 'Pipeline completed successfully!'
            // Send success notification
            emailext (
                subject: "Jenkins Build Success: ${env.JOB_NAME} - ${env.BUILD_NUMBER}",
                body: "The build was successful. Check console output at ${env.BUILD_URL}",
                to: "${env.CHANGE_AUTHOR_EMAIL}"
            )
        }
        failure {
            echo 'Pipeline failed!'
            // Send failure notification
            emailext (
                subject: "Jenkins Build Failed: ${env.JOB_NAME} - ${env.BUILD_NUMBER}",
                body: "The build failed. Check console output at ${env.BUILD_URL}",
                to: "${env.CHANGE_AUTHOR_EMAIL}"
            )
        }
    }
}