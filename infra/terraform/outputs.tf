output "load_balancer_dns" {
  description = "ALB DNS name"
  value       = aws_lb.enterprisemind.dns_name
}

output "database_endpoint" {
  description = "PostgreSQL endpoint"
  value       = aws_db_instance.enterprisemind.address
  sensitive   = true
}

output "ecs_cluster_name" {
  description = "ECS cluster name"
  value       = aws_ecs_cluster.enterprisemind.name
}
