variable "aws_region" {
  description = "AWS region"
  type        = string
  default     = "ap-southeast-1"
}

variable "environment" {
  description = "Deployment environment (dev/staging/prod)"
  type        = string
  default     = "dev"
}

variable "domain" {
  description = "Domain for the application"
  type        = string
  default     = "company.com"
}

variable "subnet_ids" {
  description = "VPC subnet IDs"
  type        = list(string)
}

variable "ecr_repository_base" {
  description = "Base ECR repository URL"
  type        = string
}

variable "image_tag" {
  description = "Docker image tag"
  type        = string
  default     = "latest"
}

variable "vpc_id" {
  description = "VPC ID for security groups and ALB"
  type        = string
}

variable "certificate_arn" {
  description = "ACM certificate ARN for HTTPS"
  type        = string
}
