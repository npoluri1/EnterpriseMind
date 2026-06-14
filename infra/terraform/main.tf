terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.6"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

# Random password for PostgreSQL
resource "random_password" "db_password" {
  length  = 24
  special = false
}

# ECS Fargate Cluster
resource "aws_ecs_cluster" "enterprisemind" {
  name = "enterprisemind-${var.environment}"
}

# IAM Role for ECS execution
resource "aws_iam_role" "ecs_execution" {
  name = "enterprisemind-ecs-execution-${var.environment}"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "ecs-tasks.amazonaws.com"
        }
      }
    ]
  })
}

resource "aws_iam_role_policy_attachment" "ecs_execution" {
  role       = aws_iam_role.ecs_execution.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

resource "aws_iam_role_policy_attachment" "ecs_execution_secrets" {
  role       = aws_iam_role.ecs_execution.name
  policy_arn = "arn:aws:iam::aws:policy/SecretsManagerReadWrite"
}

# CloudWatch Log Group
resource "aws_cloudwatch_log_group" "enterprisemind" {
  name              = "/ecs/enterprisemind-${var.environment}"
  retention_in_days = 90
}

# Secrets Manager
resource "aws_secretsmanager_secret" "enterprisemind_secrets" {
  name = "enterprisemind-secrets-${var.environment}"
}

# ECS Task Definition - Backend
resource "aws_ecs_task_definition" "backend" {
  family                   = "enterprisemind-backend-${var.environment}"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = "1024"
  memory                   = "3072"
  execution_role_arn       = aws_iam_role.ecs_execution.arn

  container_definitions = jsonencode([
    {
      name  = "backend"
      image = "${var.ecr_repository_base}/enterprisemind-backend:${var.image_tag}"
      portMappings = [
        {
          containerPort = 8000
          protocol      = "tcp"
        }
      ]
      environment = [
        { name = "MILVUS_HOST", value = "milvus.${var.environment}.local" },
        { name = "POSTGRES_HOST", value = aws_db_instance.enterprisemind.address },
        { name = "NEO4J_URI", value = "bolt://${aws_db_instance.enterprisemind.address}:7687" },
      ]
      secrets = [
        { name = "CONFLUENCE_API_TOKEN", valueFrom = aws_secretsmanager_secret.enterprisemind_secrets.arn },
        { name = "JIRA_API_TOKEN", valueFrom = aws_secretsmanager_secret.enterprisemind_secrets.arn },
        { name = "GITHUB_TOKEN", valueFrom = aws_secretsmanager_secret.enterprisemind_secrets.arn },
      ]
      logConfiguration = {
        logDriver = "awslogs"
        options = {
          "awslogs-group"         = aws_cloudwatch_log_group.enterprisemind.name
          "awslogs-region"        = var.aws_region
          "awslogs-stream-prefix" = "backend"
        }
      }
    }
  ])
}

# ECS Task Definition - Frontend
resource "aws_ecs_task_definition" "frontend" {
  family                   = "enterprisemind-frontend-${var.environment}"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = "512"
  memory                   = "1024"
  execution_role_arn       = aws_iam_role.ecs_execution.arn

  container_definitions = jsonencode([
    {
      name  = "frontend"
      image = "${var.ecr_repository_base}/enterprisemind-frontend:${var.image_tag}"
      portMappings = [
        {
          containerPort = 80
          protocol      = "tcp"
        }
      ]
      environment = [
        { name = "NEXT_PUBLIC_API_URL", value = "https://enterprisemind.${var.domain}" },
      ]
    }
  ])
}

# ALB Target Groups
resource "aws_lb_target_group" "frontend" {
  name        = "enterprisemind-frontend-${var.environment}"
  port        = 80
  protocol    = "HTTP"
  vpc_id      = var.vpc_id
  target_type = "ip"
}

resource "aws_lb_target_group" "backend" {
  name        = "enterprisemind-backend-${var.environment}"
  port        = 8000
  protocol    = "HTTP"
  vpc_id      = var.vpc_id
  target_type = "ip"
}

# ALB
resource "aws_lb" "enterprisemind" {
  name               = "enterprisemind-${var.environment}"
  internal           = var.environment == "prod" ? false : true
  load_balancer_type = "application"
  subnets            = var.subnet_ids
}

resource "aws_lb_listener" "frontend" {
  load_balancer_arn = aws_lb.enterprisemind.arn
  port              = 443
  protocol          = "HTTPS"
  ssl_policy        = "ELBSecurityPolicy-TLS13-1-2-2021-06"
  certificate_arn   = var.certificate_arn

  default_action {
    type = "forward"
    target_group_arn = aws_lb_target_group.frontend.arn
  }
}

resource "aws_lb_listener_rule" "api" {
  listener_arn = aws_lb_listener.frontend.arn
  priority     = 100

  action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.backend.arn
  }

  condition {
    path_pattern {
      values = ["/api/*", "/ws/*"]
    }
  }
}

# RDS PostgreSQL
resource "aws_db_instance" "enterprisemind" {
  identifier        = "enterprisemind-${var.environment}"
  engine            = "postgres"
  engine_version    = "16"
  instance_class    = "db.t3.medium"
  allocated_storage = 100
  db_name           = "enterprisemind"
  username          = "enterprisemind"
  password          = random_password.db_password.result
  skip_final_snapshot = var.environment != "prod"
  storage_encrypted   = true
  backup_retention_period = var.environment == "prod" ? 30 : 7
  deletion_protection = var.environment == "prod"
}

# ECS Service - Backend
resource "aws_ecs_service" "backend" {
  name            = "enterprisemind-backend-${var.environment}"
  cluster         = aws_ecs_cluster.enterprisemind.id
  task_definition = aws_ecs_task_definition.backend.arn
  desired_count   = var.environment == "prod" ? 3 : 1
  launch_type     = "FARGATE"

  network_configuration {
    subnets         = var.subnet_ids
    security_groups = [aws_security_group.backend.id]
    assign_public_ip = var.environment != "prod"
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.backend.arn
    container_name   = "backend"
    container_port   = 8000
  }
}

# ECS Service - Frontend
resource "aws_ecs_service" "frontend" {
  name            = "enterprisemind-frontend-${var.environment}"
  cluster         = aws_ecs_cluster.enterprisemind.id
  task_definition = aws_ecs_task_definition.frontend.arn
  desired_count   = var.environment == "prod" ? 2 : 1
  launch_type     = "FARGATE"

  network_configuration {
    subnets         = var.subnet_ids
    security_groups = [aws_security_group.frontend.id]
    assign_public_ip = var.environment != "prod"
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.frontend.arn
    container_name   = "frontend"
    container_port   = 80
  }
}

# Security Groups
resource "aws_security_group" "backend" {
  name        = "enterprisemind-backend-${var.environment}"
  description = "Security group for EnterpriseMind backend"
  vpc_id      = var.vpc_id

  ingress {
    from_port       = 8000
    to_port         = 8000
    protocol        = "tcp"
    security_groups = [aws_security_group.frontend.id]
  }
}

resource "aws_security_group" "frontend" {
  name        = "enterprisemind-frontend-${var.environment}"
  description = "Security group for EnterpriseMind frontend"
  vpc_id      = var.vpc_id

  ingress {
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}
